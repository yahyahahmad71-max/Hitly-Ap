import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getAutoRetryDelayMs,
  getPositionOptionsForAttempt,
  mapGeolocationPositionError,
} from './geolocation';

test('getAutoRetryDelayMs returns fixed 4s for permission_denied and capped backoff for other codes', () => {
  assert.equal(getAutoRetryDelayMs('permission_denied', 1), 4000);
  assert.equal(getAutoRetryDelayMs('permission_denied', 3), 4000);
  assert.equal(getAutoRetryDelayMs('timeout', 1), 2000);
  assert.equal(getAutoRetryDelayMs('timeout', 2), 4000);
  assert.equal(getAutoRetryDelayMs('timeout', 4), 6000);
});

test('getPositionOptionsForAttempt prioritizes high accuracy on first attempt and fast balanced fallback on retries', () => {
  const first = getPositionOptionsForAttempt(0);
  assert.equal(first.enableHighAccuracy, true);
  assert.equal(first.timeout, 8000);

  const retry = getPositionOptionsForAttempt(1);
  assert.equal(retry.enableHighAccuracy, false);
  assert.equal(retry.timeout, 12000);
});

test('mapGeolocationPositionError maps standard geolocation error codes cleanly', () => {
  const mkErr = (code: number) =>
    ({
      code,
      PERMISSION_DENIED: 1,
      POSITION_UNAVAILABLE: 2,
      TIMEOUT: 3,
      message: 'err',
    }) as GeolocationPositionError;

  const denied = mapGeolocationPositionError(mkErr(1));
  assert.equal(denied.code, 'permission_denied');
  assert.equal(denied.canAutoRetry, true);

  const unavailable = mapGeolocationPositionError(mkErr(2));
  assert.equal(unavailable.code, 'position_unavailable');
  assert.equal(unavailable.canAutoRetry, true);

  const timeout = mapGeolocationPositionError(mkErr(3));
  assert.equal(timeout.code, 'timeout');
  assert.equal(timeout.canAutoRetry, true);
});
