export interface CartItem {
  id: number;
  tableId: number;
  itemId: number;
  quantity: number;
  isHalfPortion: boolean;
  item: {
    id: number;
    name: string;
    fullPrice: number;
    halfPrice?: number;
    subcategory?: string;
    tags?: string[];
    description?: string;
    imageUrl?: string;
  };
  createdAt?: Date;
  updatedAt?: Date;
}

export interface Cart {
  items: CartItem[];
  total: number;
}

export interface OrderItem {
  id: number;
  orderId: number;
  itemId: number;
  quantity: number;
  price: number;
  isHalfPortion: boolean;
  item?: {
    id: number;
    name: string;
    fullPrice: number;
    halfPrice?: number;
    description?: string;
    imageUrl?: string;
  };
}

export interface Order {
  id: number;
  tableId: number;
  status: 'PENDING' | 'PREPARING' | 'READY' | 'DELIVERED' | 'COMPLETED' | 'CANCELLED';
  total: number;
  orderItems: OrderItem[];
  createdAt: Date;
  updatedAt: Date;
} 