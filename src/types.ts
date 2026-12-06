export type Category =
  | 'All'
  | 'Relay & Wired'
  | 'Plug & Play'
  | 'Fleet & Pro'
  | 'Fuel Monitoring';

export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating-desc';

export interface ProductVariant {
  name: string;
  hex: string;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  name: string;
  subtitle: string;
  category: Exclude<Category, 'All'>;
  price: number;
  originalPrice?: number;
  rating: number;
  reviewCount: number;
  badge?: string;
  image: string;
  inStock: boolean;
  stockCount: number;
  description: string;
  variants: ProductVariant[];
  sizes?: string[];
  specs: ProductSpec[];
  featured?: boolean;
}

export interface CartItem {
  key: string;
  productId: string;
  name: string;
  price: number;
  image: string;
  variantName: string;
  variantHex: string;
  size?: string;
  quantity: number;
}

export interface OrderRecord {
  id: string;
  createdAt: string;
  customerName: string;
  email: string;
  address: string;
  city: string;
  postalCode: string;
  shippingMethod: 'standard' | 'express';
  paymentMethod: 'card' | 'cod';
  items: CartItem[];
  subtotal: number;
  discount: number;
  shippingCost: number;
  total: number;
  syncedToCloud?: boolean;
}
