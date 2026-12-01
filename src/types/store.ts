export type ProductCategory = 'Lighting' | 'Audio' | 'Desk & Craft' | 'Tableware';

export type CurrencyCode = 'USD' | 'INR';

export type FinishTone = 'default' | 'obsidian' | 'chalk' | 'bronze' | 'slate' | 'warm';

export interface ProductVariant {
  id: string;
  name: string;
  finishHex: string;
  sku: string;
  stock: number;
  priceDeltaCents?: number;
  tone?: FinishTone;
  imageUrl?: string;
}

export interface ProductReview {
  id: string;
  productId: string;
  authorName: string;
  rating: number;
  comment: string;
  images?: string[];
  createdAt: string;
  verifiedPurchase: boolean;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: ProductCategory;
  priceCents: number;
  tagline: string;
  description: string;
  dimensions: string;
  materials: string;
  warranty: string;
  badge?: string;
  imageUrl: string;
  variants: ProductVariant[];
}

export interface DemoUser {
  id: string;
  fullName: string;
  email: string;
  createdAt: string;
}

export interface CartItem {
  productId: string;
  variantId: string;
  quantity: number;
}

export type PendingGateAction =
  | {type: 'cart'; productId: string; variantId: string; quantity: number}
  | {type: 'wishlist'; productId: string};

export interface ShippingAddress {
  fullName: string;
  email: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export type ShippingMethod = 'standard' | 'express';

export type PaymentMethodType = 'card' | 'upi' | 'cod';

export type OrderTrackingStep = 'confirmed' | 'packed' | 'shipped' | 'delivered';

export interface AmountBreakdown {
  subtotalCents: number;
  discountCents: number;
  shippingCents: number;
  taxCents: number;
  totalCents: number;
  promoCode: string | null;
}

export interface VerifiedLineItem {
  productId: string;
  variantId: string;
  productName: string;
  variantName: string;
  sku: string;
  unitPriceCents: number;
  quantity: number;
  lineTotalCents: number;
  imageUrl: string;
}

export interface OrderReceipt {
  orderId: string;
  transactionId: string;
  sessionId: string;
  status: 'confirmed';
  trackingStatus: OrderTrackingStep;
  paymentStatus: 'paid' | 'cod_pending';
  paymentMethod: PaymentMethodType;
  paymentLabel: string;
  currency: CurrencyCode;
  createdAt: string;
  items: VerifiedLineItem[];
  amounts: AmountBreakdown;
  shippingMethod: ShippingMethod;
  shippingAddress: ShippingAddress;
  receiptSignature: string;
}
