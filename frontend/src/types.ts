export type UserRole = 'customer' | 'admin';

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}

export interface Product {
  id: number;
  name: string;
  description: string;
  category: string;
  price: number;
  stock: number;
  image_url: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export type OrderStatus = 'Pending' | 'Processing' | 'Shipped' | 'Delivered';

export interface Order {
  id: number;
  user_id: number;
  total_amount: number;
  status: OrderStatus;
  payment_method: string;
  shipping_address: string;
  created_at: string;
  customer_name?: string;
  customer_email?: string;
}
