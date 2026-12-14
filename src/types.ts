export type CategoryId =
  | 'all'
  | 'grill'
  | 'shawarma'
  | 'koshary'
  | 'seafood'
  | 'sweets';

export interface DeliveryZone {
  id: string;
  name: string;
  deliveryFee: number;
  etaMinutes: string;
}

export interface MenuVariant {
  id: string;
  label: string;
  price: number;
}

export interface MenuItem {
  id: string;
  restaurantId: string;
  category: string;
  name: string;
  description: string;
  price: number;
  variants?: MenuVariant[];
  popular?: boolean;
}

export interface Restaurant {
  id: string;
  name: string;
  categoryId: Exclude<CategoryId, 'all'>;
  cuisineText: string;
  description: string;
  image: string;
  rating: number;
  reviewCount: number;
  deliveryTime: string;
  minOrder: number;
  featured?: boolean;
  address: string;
  menuCategories: string[];
  menu: MenuItem[];
}

export interface CartItem {
  cartKey: string;
  restaurantId: string;
  restaurantName: string;
  itemId: string;
  name: string;
  variantLabel?: string;
  unitPrice: number;
  quantity: number;
}

export type OrderStatus =
  | 'confirmed'
  | 'preparing'
  | 'on_the_way'
  | 'delivered';

export type DriverDeliveryStage =
  | 'heading_to_restaurant'
  | 'picked_up'
  | 'heading_to_customer'
  | 'delivered';

export type PaymentMethod = 'cash' | 'vodafone_cash';

export type LocationMode = 'gps' | 'manual';

export interface LatLngCoords {
  lat: number;
  lng: number;
}

export interface Order {
  id: string;
  createdAt: string;
  restaurantId: string;
  restaurantName: string;
  zoneName: string;
  customerName: string;
  customerPhone: string;
  address: string;
  locationMode?: LocationMode;
  coordinates?: LatLngCoords;
  notes?: string;
  paymentMethod: PaymentMethod;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: OrderStatus;
  assignedDriverPhone?: string;
  assignedDriverName?: string;
  driverStage?: DriverDeliveryStage;
  rejectedByDrivers?: string[];
}

export type UserRole = 'customer' | 'restaurant' | 'driver';

export interface UserAccount {
  name: string;
  phone: string;
  zoneId: string;
  password: string;
  role: UserRole;
  verified?: boolean;
  restaurantId?: string;
  vehicleType?: string;
}

