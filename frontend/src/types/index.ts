export interface User {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: 'user' | 'admin';
  isActive: boolean;
  emailVerified: boolean;
  lastLogin?: string;
  addresses: Address[];
  createdAt: string;
  updatedAt: string;
}

export interface Address {
  _id: string;
  type: 'home' | 'work' | 'other';
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  isDefault: boolean;
}

export interface Product {
  _id: string;
  name: string;
  slug: string;
  description: string;
  shortDescription?: string;
  sku: string;
  price: number;
  comparePrice?: number;
  category: Category;
  subcategory?: Category;
  brand?: string;
  images: ProductImage[];
  variants?: ProductVariant[];
  inventory: {
    trackQuantity: boolean;
    quantity: number;
    allowBackorder: boolean;
    lowStockThreshold: number;
  };
  shipping: {
    weight: number;
    dimensions?: {
      length: number;
      width: number;
      height: number;
    };
    requiresShipping: boolean;
  };
  tags: string[];
  status: 'active' | 'draft' | 'archived';
  featured: boolean;
  rating: {
    average: number;
    count: number;
  };
  salesCount: number;
  viewCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProductImage {
  url: string;
  alt?: string;
  isMain: boolean;
}

export interface ProductVariant {
  name: string;
  options: {
    name: string;
    value: string;
    priceModifier: number;
  }[];
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  parent?: string;
  isActive: boolean;
  sortOrder: number;
  subcategories?: Category[];
  productCount?: number;
}

export interface Order {
  _id: string;
  orderNumber: string;
  user: string | User;
  items: OrderItem[];
  status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded';
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded' | 'partially_refunded';
  paymentMethod: 'stripe' | 'paypal' | 'cod';
  paymentId?: string;
  subtotal: number;
  tax: number;
  shipping: number;
  discount: number;
  total: number;
  currency: string;
  shippingAddress: Address;
  billingAddress: Address;
  tracking?: {
    number: string;
    carrier: string;
    url: string;
  };
  notes?: string;
  statusHistory: {
    status: string;
    timestamp: string;
    note?: string;
    updatedBy?: string;
  }[];
  createdAt: string;
  updatedAt: string;
}

export interface OrderItem {
  product: Product | string;
  variant?: {
    name: string;
    options: {
      name: string;
      value: string;
    }[];
  };
  quantity: number;
  price: number;
  total: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
  variant?: ProductVariant;
}

export interface ApiResponse<T> {
  data?: T;
  message: string;
  [key: string]: any;
}

export interface PaginatedResponse<T> {
  [key: string]: any;
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}
