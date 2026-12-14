import { useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChefHat,
  ChevronDown,
  ChevronUp,
  LocateFixed,
  MapPin,
  Navigation,
  Phone,
  PlusCircle,
  RotateCcw,
  Truck,
  XCircle,
} from 'lucide-react';
import {
  DriverDeliveryStage,
  LatLngCoords,
  Order,
  OrderStatus,
  Restaurant,
  UserAccount,
} from '../types';
import { DriverRouteMap } from './DriverRouteMap';
import { ThemeToggleButton } from './ThemeToggleButton';

interface RolePortalViewProps {
  user: UserAccount;
  orders: Order[];
  restaurants: Restaurant[];
  hasMapsKey: boolean;
  isDark: boolean;
  initialDriverCoords?: LatLngCoords | null;
  onToggleTheme: () => void;
  onUpdateOrderStatus: (orderId: string, nextStatus: OrderStatus) => void;
  onAcceptOrder?: (orderId: string) => void;
  onRejectOrder?: (orderId: string) => void;
  onRestoreRejectedOrder?: (orderId: string) => void;
  onDriverStageChange?: (
    orderId: string,
    nextStage: DriverDeliveryStage
  ) => void;
  onCreateDemoOrder?: () => void;
  onLogout: () => void;
}

const STATUS_LABELS: Record<OrderStatus, string> = {
  confirmed: 'تم تأكيد الطلب',
  preparing: 'جاري التحضير بالمطعم',
  on_the_way: 'المندوب في الطريق',
  delivered: 'تم التوصيل',
};

const DRIVER_EXECUTION_STAGES = [
  { id: 'heading_to_restaurant', label: 'التوجه للمطعم' },
  { id: 'picked_up', label: 'استلام الطلب' },
  { id: 'heading_to_customer', label: 'التوجه للعميل' },
  { id: 'delivered', label: 'تأكيد التسليم' },
] as const;

function getDriverStageProgress(order: Order): {
  completedCount: number;
  activeStepIndex: number;
  isToCustomerPhase: boolean;
} {
  if (order.driverStage === 'delivered' || order.status === 'delivered') {
    return {
      completedCount: 4,
      activeStepIndex: 3,
      isToCustomerPhase: true,
    };
  }
  if (
    order.driverStage === 'heading_to_customer' ||
    order.driverStage === 'picked_up' ||
    order.status === 'on_the_way'
  ) {
    return {
      completedCount: 2,
      activeStepIndex: 2,
      isToCustomerPhase: true,
    };
  }
  return {
    completedCount: 0,
    activeStepIndex: 0,
    isToCustomerPhase: false,
  };
}

export function RolePortalView({
  user,
  orders,
  restaurants,
  hasMapsKey,
  isDark,
  initialDriverCoords = null,
  onToggleTheme,
  onUpdateOrderStatus,
  onAcceptOrder,
  onRejectOrder,
  onRestoreRejectedOrder,
  onDriverStageChange,
  onCreateDemoOrder,
  onLogout,
}: RolePortalViewProps) {
  const isRestaurant = user.role === 'restaurant';
  const [selectedDriverOrderId, setSelectedDriverOrderId] = useState<
    string | null
  >(null);
  const [showRejectedOrders, setShowRejectedOrders] = useState(false);

  const managedRestaurant = isRestaurant
    ? restaurants.find((r) => r.id === user.restaurantId) || restaurants[0]
    : null;

  const restaurantActiveOrders = isRestaurant
    ? orders.filter(
        (o) =>
          o.status !== 'delivered' &&
          (!user.restaurantId ||
            o.restaurantId === user.restaurantId ||
            o.restaurantName === user.name)
      )
    : [];

  const restaurantCompletedOrders = isRestaurant
    ? orders.filter(
        (o) =>
          o.status === 'delivered' &&
          (!user.restaurantId ||
            o.restaurantId === user.restaurantId ||
            o.restaurantName === user.name)
      )
    : [];

  const myActiveDriverOrders = !isRestaurant
    ? orders.filter(
        (o) => o.assignedDriverPhone === user.phone && o.status !== 'delivered'
      )
    : [];

  const availableDriverOrders = !isRestaurant
    ? orders.filter(
        (o) =>
          !o.assignedDriverPhone &&
          o.status !== 'delivered' &&
          !(o.rejectedByDrivers || []).includes(user.phone)
      )
    : [];

  const rejectedDriverOrders = !isRestaurant
    ? orders.filter(
        (o) =>
          o.status !== 'delivered' &&
          (o.rejectedByDrivers || []).includes(user.phone)
      )
    : [];

  const completedOrders = isRestaurant
    ? restaurantCompletedOrders
    : orders.filter(
        (o) =>
          o.status === 'delivered' &&
          (!o.assignedDriverPhone || o.assignedDriverPhone === user.phone)
      );

  const activeRouteOrder =
    !isRestaurant && myActiveDriverOrders.length > 0
      ? myActiveDriverOrders.find((o) => o.id === selectedDriverOrderId) ||
        myActiveDriverOrders[0]
      : null;

  const activeRouteRestaurant = activeRouteOrder
    ? restaurants.find(
        (r) =>
          r.id === activeRouteOrder.restaurantId ||
          r.name === activeRouteOrder.restaurantName
      ) || null
    : null;

  const scrollToRouteMap = () => {
    const mapEl = document.getElementById('driver-route-map');
    if (mapEl) {
      mapEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSelectRouteOrder = (orderId: string) => {
    setSelectedDriverOrderId(orderId);
    scrollToRouteMap();
  };

  const handleAcceptDriverOrderClick = (orderId: string) => {
    onAcceptOrder?.(orderId);
    setSelectedDriverOrderId(orderId);
    scrollToRouteMap();
  };

  const activeHeaderCount = isRestaurant
    ? restaurantActiveOrders.length
    : myActiveDriverOrders.length;

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA] dark:bg-zinc-950 text-[#18181B] dark:text-zinc-100">
      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-sm border-b border-stone-200 dark:border-zinc-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-8">
          <a
            href="#portal-top"
            className="font-display text-2xl font-bold tracking-tight text-[#18181B] dark:text-zinc-100 whitespace-nowrap shrink-0"
          >
            هاتلي
          </a>

          <nav
            aria-label="تنقل لوحة التحكم"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-stone-600 dark:text-zinc-300"
          >
            {!isRestaurant && (
              <a
                href="#driver-route-map"
                className="hover:text-[#18181B] dark:hover:text-white hover:underline underline-offset-8 decoration-[#C84300] dark:decoration-[#FF7A33] decoration-2 transition-colors whitespace-nowrap shrink-0"
              >
                مسار التوصيل
              </a>
            )}
            <a
              href="#active-orders"
              className="hover:text-[#18181B] dark:hover:text-white hover:underline underline-offset-8 decoration-[#C84300] dark:decoration-[#FF7A33] decoration-2 transition-colors whitespace-nowrap shrink-0"
            >
              {isRestaurant ? 'الطلبات الواردة' : 'الطلبات النشطة والمتاحة'}
            </a>
            <a
              href="#completed-orders"
              className="hover:text-[#18181B] dark:hover:text-white hover:underline underline-offset-8 decoration-[#C84300] dark:decoration-[#FF7A33] decoration-2 transition-colors whitespace-nowrap shrink-0"
            >
              الطلبات المكتملة
            </a>
            {isRestaurant && (
              <a
                href="#kitchen-menu"
                className="hover:text-[#18181B] dark:hover:text-white hover:underline underline-offset-8 decoration-[#C84300] dark:decoration-[#FF7A33] decoration-2 transition-colors whitespace-nowrap shrink-0"
              >
                قائمة المطعم
              </a>
            )}
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <ThemeToggleButton isDark={isDark} onToggle={onToggleTheme} />
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-2 bg-[#18181B] dark:bg-zinc-100 hover:bg-stone-800 dark:hover:bg-white text-white dark:text-zinc-950 text-sm font-semibold px-4 py-2.5 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>تسجيل الخروج</span>
            </button>
          </div>
        </div>
      </header>

      <main
        id="portal-top"
        className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-10 space-y-12"
      >
        {/* Role Header Summary */}
        <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-stone-200 dark:border-zinc-800">
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-[#C84300] dark:text-[#FF7A33]">
              {isRestaurant
                ? `بوابة شريك المطعم · ${managedRestaurant?.name || user.name}`
                : `بوابة مندوب التوصيل · ${user.vehicleType || 'دراجة نارية'}`}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#18181B] dark:text-zinc-100">
              أهلاً، {user.name}
            </h1>
            <p className="text-sm text-stone-600 dark:text-zinc-300 tabular-nums">
              رقم الحساب: <span dir="ltr">{user.phone}</span> ·{' '}
              {isRestaurant
                ? `الطلبات النشطة: ${activeHeaderCount}`
                : `قيد التنفيذ: ${myActiveDriverOrders.length} · متاحة للقبول: ${availableDriverOrders.length}`}{' '}
              · المكتملة: {completedOrders.length}
            </p>
          </div>
        </section>

        {/* Driver Route Map Section */}
        {!isRestaurant && (
          <DriverRouteMap
            order={activeRouteOrder}
            restaurant={activeRouteRestaurant}
            hasMapsKey={hasMapsKey}
            isDark={isDark}
            initialDriverCoords={initialDriverCoords}
          />
        )}

        {/* Active Orders Workspace */}
        {isRestaurant ? (
          <section id="active-orders" className="scroll-mt-20 space-y-5">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#18181B] dark:text-zinc-100">
              الطلبات الواردة قيد المتابعة
            </h2>

            {restaurantActiveOrders.length === 0 ? (
              <div className="bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 rounded-xl p-10 text-center">
                <ChefHat
                  className="w-8 h-8 text-stone-400 dark:text-zinc-500 mx-auto mb-3"
                  strokeWidth={1.5}
                />
                <p className="font-display text-base font-semibold text-[#18181B] dark:text-zinc-100 mb-1">
                  لا توجد طلبات نشطة حالياً
                </p>
                <p className="text-sm text-stone-600 dark:text-zinc-300">
                  عند إرسال أي عميل لطلب جديد من واجهة العملاء، سيظهر هنا فوراً
                  للمتابعة والتحديث.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {restaurantActiveOrders.map((order) => (
                  <article
                    key={order.id}
                    className="bg-white dark:bg-zinc-900 rounded-xl p-6 flex flex-col justify-between gap-5 border border-stone-200 dark:border-zinc-800"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2 text-xs text-stone-500 dark:text-zinc-400 tabular-nums">
                        <span className="font-bold text-[#C84300] dark:text-[#FF7A33]">
                          طلب #{order.id}
                        </span>
                        <span>{order.createdAt}</span>
                      </div>

                      <div>
                        <h3 className="font-display text-lg font-bold text-[#18181B] dark:text-zinc-100">
                          {order.restaurantName}
                        </h3>
                        <p className="text-xs font-medium text-stone-600 dark:text-zinc-300 mt-0.5">
                          الحالة الحالية: {STATUS_LABELS[order.status]}
                        </p>
                      </div>

                      <div className="p-3.5 rounded-lg bg-stone-50 dark:bg-zinc-800/70 border border-stone-200 dark:border-zinc-700 space-y-1.5 text-xs text-stone-700 dark:text-zinc-300">
                        <p className="font-semibold text-[#18181B] dark:text-zinc-100">
                          العميل: {order.customerName}
                        </p>
                        <p className="flex items-center gap-1.5 tabular-nums">
                          <Phone className="w-3.5 h-3.5 text-stone-400 dark:text-zinc-500 shrink-0" />
                          <span dir="ltr">{order.customerPhone}</span>
                        </p>
                        <p className="flex items-start gap-1.5">
                          {order.coordinates ? (
                            <LocateFixed className="w-3.5 h-3.5 text-[#C84300] dark:text-[#FF7A33] shrink-0 mt-0.5" />
                          ) : (
                            <MapPin className="w-3.5 h-3.5 text-stone-400 dark:text-zinc-500 shrink-0 mt-0.5" />
                          )}
                          <span>
                            {order.zoneName} — {order.address}
                          </span>
                        </p>
                      </div>

                      <div className="text-xs text-stone-600 dark:text-zinc-300 space-y-1">
                        <p className="font-semibold text-[#18181B] dark:text-zinc-100">
                          الأصناف:
                        </p>
                        <p>
                          {order.items
                            .map(
                              (i) =>
                                `${i.name}${i.variantLabel ? ` (${i.variantLabel})` : ''} × ${i.quantity}`
                            )
                            .join('، ')}
                        </p>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-stone-100 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-3">
                      <span className="text-sm font-bold text-[#18181B] dark:text-zinc-100 tabular-nums">
                        الإجمالي: {order.total} ج.م
                      </span>

                      <div className="flex items-center gap-2">
                        {order.status === 'confirmed' && (
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateOrderStatus(order.id, 'preparing')
                            }
                            className="px-4 py-2 rounded-lg bg-[#C84300] hover:bg-[#B03A00] text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                          >
                            بدء التحضير
                          </button>
                        )}
                        {order.status === 'preparing' && (
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateOrderStatus(order.id, 'on_the_way')
                            }
                            className="px-4 py-2 rounded-lg bg-[#18181B] dark:bg-zinc-100 hover:bg-stone-800 dark:hover:bg-white text-white dark:text-zinc-950 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                          >
                            تسليم للمندوب
                          </button>
                        )}
                        {order.status === 'on_the_way' && (
                          <span className="text-xs font-semibold text-stone-500 dark:text-zinc-400">
                            خرج مع المندوب
                          </span>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        ) : (
          <div id="active-orders" className="scroll-mt-20 space-y-10">
            {/* Driver Section 1: Accepted / Active Deliveries */}
            <section className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-[#18181B] dark:text-zinc-100">
                    طلباتي النشطة قيد التنفيذ ({myActiveDriverOrders.length})
                  </h2>
                  <p className="text-xs text-stone-600 dark:text-zinc-400 mt-1">
                    اتبع مراحل التوصيل بالترتيب لتحديث خط السير تلقائياً بين
                    المطعم والعميل.
                  </p>
                </div>
              </div>

              {myActiveDriverOrders.length === 0 ? (
                <div className="bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 rounded-xl p-8 text-center">
                  <Truck
                    className="w-7 h-7 text-stone-400 dark:text-zinc-500 mx-auto mb-2.5"
                    strokeWidth={1.5}
                  />
                  <p className="font-display text-base font-semibold text-[#18181B] dark:text-zinc-100 mb-1">
                    لا توجد طلبات مقبولة قيد التنفيذ حالياً
                  </p>
                  <p className="text-xs text-stone-600 dark:text-zinc-400">
                    اقبل أحد الطلبات المتاحة بالأسفل لبدء مراحل التنفيذ وتفعيل
                    التوجيه على الخريطة.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {myActiveDriverOrders.map((order) => {
                    const isSelectedRoute = activeRouteOrder?.id === order.id;
                    const progress = getDriverStageProgress(order);

                    return (
                      <article
                        key={order.id}
                        className={`bg-white dark:bg-zinc-900 rounded-xl p-6 flex flex-col justify-between gap-5 border transition-colors ${
                          isSelectedRoute
                            ? 'border-[#C84300] dark:border-[#FF7A33] ring-1 ring-[#C84300]/25 dark:ring-[#FF7A33]/30'
                            : 'border-stone-200 dark:border-zinc-800'
                        }`}
                      >
                        <div className="space-y-4">
                          <div className="flex items-center justify-between gap-2 text-xs text-stone-500 dark:text-zinc-400 tabular-nums">
                            <span className="font-bold text-[#C84300] dark:text-[#FF7A33]">
                              طلب نشط #{order.id}
                            </span>
                            <span>{order.createdAt}</span>
                          </div>

                          <div>
                            <h3 className="font-display text-lg font-bold text-[#18181B] dark:text-zinc-100">
                              {order.restaurantName}
                            </h3>
                            <p className="text-xs font-medium text-stone-600 dark:text-zinc-300 mt-0.5">
                              {progress.isToCustomerPhase
                                ? 'تم الاستلام من المطعم — في الطريق إلى العميل'
                                : 'المرحلة الأولى: توجه إلى المطعم لاستلام الطلب'}
                            </p>
                          </div>

                          {/* 4-Stage Execution Stepper */}
                          <div className="grid grid-cols-4 gap-1.5 pt-1">
                            {DRIVER_EXECUTION_STAGES.map((stage, idx) => {
                              const isCompleted = idx < progress.completedCount;
                              const isCurrent = idx === progress.activeStepIndex;
                              return (
                                <div
                                  key={stage.id}
                                  className={`rounded-lg px-2 py-2 border text-center space-y-1 transition-colors ${
                                    isCompleted
                                      ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
                                      : isCurrent
                                        ? 'bg-[#C84300]/10 dark:bg-[#FF7A33]/15 border-[#C84300] dark:border-[#FF7A33] text-[#C84300] dark:text-[#FF7A33]'
                                        : 'bg-stone-50 dark:bg-zinc-800/60 border-stone-200 dark:border-zinc-700 text-stone-400 dark:text-zinc-500'
                                  }`}
                                >
                                  <div className="flex items-center justify-center">
                                    {isCompleted ? (
                                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                                    ) : (
                                      <span className="text-[11px] font-bold tabular-nums">
                                        {idx + 1}
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-[10px] sm:text-[11px] font-semibold leading-tight">
                                    {stage.label}
                                  </p>
                                </div>
                              );
                            })}
                          </div>

                          <div className="p-3.5 rounded-lg bg-stone-50 dark:bg-zinc-800/70 border border-stone-200 dark:border-zinc-700 space-y-1.5 text-xs text-stone-700 dark:text-zinc-300">
                            <p className="font-semibold text-[#18181B] dark:text-zinc-100">
                              العميل: {order.customerName}
                            </p>
                            <p className="flex items-center gap-1.5 tabular-nums">
                              <Phone className="w-3.5 h-3.5 text-stone-400 dark:text-zinc-500 shrink-0" />
                              <span dir="ltr">{order.customerPhone}</span>
                            </p>
                            <p className="flex items-start gap-1.5">
                              {order.coordinates ? (
                                <LocateFixed className="w-3.5 h-3.5 text-[#C84300] dark:text-[#FF7A33] shrink-0 mt-0.5" />
                              ) : (
                                <MapPin className="w-3.5 h-3.5 text-stone-400 dark:text-zinc-500 shrink-0 mt-0.5" />
                              )}
                              <span>
                                {order.zoneName} — {order.address}
                              </span>
                            </p>
                            {order.coordinates && (
                              <p
                                className="text-[11px] text-emerald-700 dark:text-emerald-400 font-medium tabular-nums"
                                dir="ltr"
                              >
                                GPS: {order.coordinates.lat.toFixed(5)},{' '}
                                {order.coordinates.lng.toFixed(5)}
                              </p>
                            )}
                          </div>

                          <div className="text-xs text-stone-600 dark:text-zinc-300 space-y-1">
                            <p className="font-semibold text-[#18181B] dark:text-zinc-100">
                              الأصناف:
                            </p>
                            <p>
                              {order.items
                                .map(
                                  (i) =>
                                    `${i.name}${i.variantLabel ? ` (${i.variantLabel})` : ''} × ${i.quantity}`
                                )
                                .join('، ')}
                            </p>
                          </div>
                        </div>

                        <div className="pt-4 border-t border-stone-100 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-3">
                          <span className="text-sm font-bold text-[#18181B] dark:text-zinc-100 tabular-nums">
                            الإجمالي: {order.total} ج.م
                          </span>

                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleSelectRouteOrder(order.id)}
                              className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap inline-flex items-center gap-1.5 cursor-pointer ${
                                isSelectedRoute
                                  ? 'border-[#C84300] dark:border-[#FF7A33] bg-[#C84300]/10 dark:bg-[#FF7A33]/15 text-[#C84300] dark:text-[#FF7A33]'
                                  : 'border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:bg-stone-50 dark:hover:bg-zinc-700 text-[#18181B] dark:text-zinc-100'
                              }`}
                            >
                              <Navigation className="w-3.5 h-3.5 shrink-0" />
                              <span>
                                {isSelectedRoute
                                  ? 'المسار معروض'
                                  : 'عرض على الخريطة'}
                              </span>
                            </button>

                            {!progress.isToCustomerPhase ? (
                              <button
                                type="button"
                                onClick={() =>
                                  onDriverStageChange?.(
                                    order.id,
                                    'heading_to_customer'
                                  )
                                }
                                className="px-4 py-2 rounded-lg bg-[#C84300] hover:bg-[#B03A00] text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                              >
                                تأكيد استلام الطلب
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() =>
                                  onDriverStageChange?.(order.id, 'delivered')
                                }
                                className="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                              >
                                تأكيد التسليم للعميل
                              </button>
                            )}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Driver Section 2: Available New Orders (Accept / Reject) */}
            <section className="pt-8 border-t border-stone-200 dark:border-zinc-800 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-[#18181B] dark:text-zinc-100">
                    طلبات متاحة للقبول ({availableDriverOrders.length})
                  </h2>
                  <p className="text-xs text-stone-600 dark:text-zinc-400 mt-1">
                    يمكنك قبول الأوردر لبدء التوصيل فوراً أو رفضه لاستبعاده من
                    قائمتك وإبقائه متاحاً للمندوبين الآخرين.
                  </p>
                </div>

                {onCreateDemoOrder && (
                  <button
                    type="button"
                    onClick={onCreateDemoOrder}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-stone-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-stone-50 dark:hover:bg-zinc-800 text-xs font-semibold text-[#18181B] dark:text-zinc-100 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <PlusCircle className="w-3.5 h-3.5 text-[#C84300] dark:text-[#FF7A33]" />
                    <span>إضافة طلب تجريبي</span>
                  </button>
                )}
              </div>

              {availableDriverOrders.length === 0 ? (
                <div className="bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 rounded-xl p-10 text-center space-y-3">
                  <Truck
                    className="w-8 h-8 text-stone-400 dark:text-zinc-500 mx-auto"
                    strokeWidth={1.5}
                  />
                  <div className="space-y-1">
                    <p className="font-display text-base font-semibold text-[#18181B] dark:text-zinc-100">
                      لا توجد طلبات متاحة جديدة حالياً
                    </p>
                    <p className="text-xs text-stone-600 dark:text-zinc-400 max-w-md mx-auto">
                      عند إرسال أي عميل لطلب جديد سيظهر هنا مع خياري قبول أو رفض
                      الأوردر. يمكنك أيضاً إنشاء طلب تجريبي لاختبار المسار
                      المباشر الآن.
                    </p>
                  </div>
                  {onCreateDemoOrder && (
                    <button
                      type="button"
                      onClick={onCreateDemoOrder}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#C84300] hover:bg-[#B03A00] text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <PlusCircle className="w-4 h-4" />
                      <span>إنشاء طلب تجريبي للاختبار</span>
                    </button>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {availableDriverOrders.map((order) => (
                    <article
                      key={order.id}
                      className="bg-white dark:bg-zinc-900 rounded-xl p-6 flex flex-col justify-between gap-5 border border-stone-200 dark:border-zinc-800"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2 text-xs text-stone-500 dark:text-zinc-400 tabular-nums">
                          <span className="font-bold text-[#C84300] dark:text-[#FF7A33]">
                            طلب جديد #{order.id}
                          </span>
                          <span>{order.createdAt}</span>
                        </div>

                        <div>
                          <h3 className="font-display text-lg font-bold text-[#18181B] dark:text-zinc-100">
                            {order.restaurantName}
                          </h3>
                          <p className="text-xs font-medium text-stone-600 dark:text-zinc-300 mt-0.5">
                            حالة المطعم: {STATUS_LABELS[order.status]}
                          </p>
                        </div>

                        <div className="p-3.5 rounded-lg bg-stone-50 dark:bg-zinc-800/70 border border-stone-200 dark:border-zinc-700 space-y-1.5 text-xs text-stone-700 dark:text-zinc-300">
                          <p className="font-semibold text-[#18181B] dark:text-zinc-100">
                            العميل: {order.customerName}
                          </p>
                          <p className="flex items-start gap-1.5">
                            {order.coordinates ? (
                              <LocateFixed className="w-3.5 h-3.5 text-[#C84300] dark:text-[#FF7A33] shrink-0 mt-0.5" />
                            ) : (
                              <MapPin className="w-3.5 h-3.5 text-stone-400 dark:text-zinc-500 shrink-0 mt-0.5" />
                            )}
                            <span>
                              {order.zoneName} — {order.address}
                            </span>
                          </p>
                        </div>

                        <div className="text-xs text-stone-600 dark:text-zinc-300 space-y-1">
                          <p className="font-semibold text-[#18181B] dark:text-zinc-100">
                            الأصناف:
                          </p>
                          <p>
                            {order.items
                              .map(
                                (i) =>
                                  `${i.name}${i.variantLabel ? ` (${i.variantLabel})` : ''} × ${i.quantity}`
                              )
                              .join('، ')}
                          </p>
                        </div>
                      </div>

                      <div className="pt-4 border-t border-stone-100 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-3">
                        <div className="text-xs tabular-nums">
                          <span className="font-bold text-sm text-[#18181B] dark:text-zinc-100">
                            {order.total} ج.م
                          </span>
                          <span className="text-stone-500 dark:text-zinc-400 mr-1.5">
                            (التوصيل {order.deliveryFee} ج.م)
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onRejectOrder?.(order.id)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/50 hover:bg-red-100 dark:hover:bg-red-900/50 text-red-700 dark:text-red-300 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                          >
                            <XCircle className="w-3.5 h-3.5 shrink-0" />
                            <span>رفض الأوردر</span>
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              handleAcceptDriverOrderClick(order.id)
                            }
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#C84300] hover:bg-[#B03A00] text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                            <span>قبول الأوردر</span>
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>

            {/* Driver Section 3: Rejected / Excluded Orders Toggle */}
            {rejectedDriverOrders.length > 0 && (
              <section className="pt-4 border-t border-stone-200 dark:border-zinc-800 space-y-3">
                <button
                  type="button"
                  onClick={() => setShowRejectedOrders((prev) => !prev)}
                  className="inline-flex items-center gap-2 text-xs font-semibold text-stone-600 dark:text-zinc-400 hover:text-[#18181B] dark:hover:text-zinc-200 cursor-pointer"
                >
                  <span>
                    الطلبات المرفوضة / المستبعدة من قائمتك (
                    {rejectedDriverOrders.length})
                  </span>
                  {showRejectedOrders ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </button>

                {showRejectedOrders && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {rejectedDriverOrders.map((order) => (
                      <div
                        key={order.id}
                        className="bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 rounded-xl p-4 flex items-center justify-between gap-4 opacity-90"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-zinc-400 tabular-nums">
                            <span>#{order.id}</span>
                            <span aria-hidden="true">·</span>
                            <span>مرفوض من قبلك</span>
                          </div>
                          <p className="font-display text-sm font-bold text-[#18181B] dark:text-zinc-100">
                            {order.restaurantName} — {order.zoneName}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRestoreRejectedOrder?.(order.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-300 dark:border-zinc-700 bg-stone-50 dark:bg-zinc-800 hover:bg-stone-100 dark:hover:bg-zinc-700 text-xs font-semibold text-[#18181B] dark:text-zinc-100 cursor-pointer shrink-0 whitespace-nowrap"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>استعادة للقائمة</span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}
          </div>
        )}

        {/* Completed Orders */}
        <section
          id="completed-orders"
          className="scroll-mt-20 pt-8 border-t border-stone-200 dark:border-zinc-800 space-y-4"
        >
          <h2 className="font-display text-lg font-bold text-[#18181B] dark:text-zinc-100">
            الطلبات المكتملة ({completedOrders.length})
          </h2>

          {completedOrders.length === 0 ? (
            <p className="text-sm text-stone-500 dark:text-zinc-400">
              لا توجد طلبات مكتملة مسجلة حتى الآن.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {completedOrders.map((order) => (
                <div
                  key={order.id}
                  className="bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 rounded-xl p-5 flex items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-zinc-400 tabular-nums">
                      <span>#{order.id}</span>
                      <span aria-hidden="true">·</span>
                      <span>{order.zoneName}</span>
                    </div>
                    <p className="font-display text-sm font-bold text-[#18181B] dark:text-zinc-100">
                      {order.customerName} — {order.restaurantName}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400 shrink-0 tabular-nums">
                    <Check className="w-4 h-4" />
                    <span>{order.total} ج.م</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Restaurant Menu Reference */}
        {isRestaurant && managedRestaurant && (
          <section
            id="kitchen-menu"
            className="scroll-mt-20 pt-8 border-t border-stone-200 dark:border-zinc-800 space-y-4"
          >
            <div>
              <h2 className="font-display text-lg font-bold text-[#18181B] dark:text-zinc-100">
                قائمة أصناف {managedRestaurant.name}
              </h2>
              <p className="text-xs text-stone-500 dark:text-zinc-400 mt-1">
                {managedRestaurant.menu.length} صنف متاح للطلب حالياً
              </p>
            </div>
            <div className="bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 rounded-xl divide-y divide-stone-200 dark:divide-zinc-800">
              {managedRestaurant.menu.slice(0, 12).map((item) => (
                <div
                  key={item.id}
                  className="px-5 py-3.5 flex items-center justify-between gap-4 text-sm"
                >
                  <div>
                    <p className="font-semibold text-[#18181B] dark:text-zinc-100">
                      {item.name}
                    </p>
                    <p className="text-xs text-stone-500 dark:text-zinc-400">
                      {item.category}
                    </p>
                  </div>
                  <span className="font-bold text-[#18181B] dark:text-zinc-100 tabular-nums shrink-0">
                    {item.price} ج.م
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
