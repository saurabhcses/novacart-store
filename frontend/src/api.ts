import type { Order, OrderStatus, Product, User } from './types';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

let demoMode = false;

let demoProducts: Product[] = [
  { id: 1, name: 'Studio Wireless Headphones', description: 'Active noise-canceling over-ear headphones with 40h battery life.', category: 'Audio', price: 199, stock: 18, image_url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600' },
  { id: 2, name: 'Minimalist Mechanical Keyboard', description: 'Hot-swappable 75% aluminum mechanical keyboard with tactile switches.', category: 'Workspace', price: 149, stock: 25, image_url: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600' },
  { id: 3, name: 'Smart Fitness Watch Pro', description: 'AMOLED display with heart-rate tracking, GPS, and 7-day battery.', category: 'Wearables', price: 229, stock: 14, image_url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600' },
  { id: 4, name: 'USB-C 8-in-1 Hub', description: '4K HDMI, 100W PD charging, Gigabit Ethernet, and SD card reader.', category: 'Accessories', price: 59, stock: 42, image_url: 'https://images.unsplash.com/photo-1625842268584-8f3296236761?w=600' },
  { id: 5, name: 'Ergonomic Desk Lamp', description: 'Stepless dimming LED task lamp with warm/cool color temperature control.', category: 'Workspace', price: 79, stock: 30, image_url: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600' },
  { id: 6, name: 'Portable Hi-Fi Speaker', description: 'Waterproof 360-degree wireless speaker with deep bass drivers.', category: 'Audio', price: 119, stock: 22, image_url: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600' },
];

let demoOrders: Order[] = [
  {
    id: 1001,
    user_id: 2,
    total_amount: 348,
    status: 'Processing',
    payment_method: 'Razorpay / Stripe Test',
    shipping_address: '221B Tech Park, Bengaluru',
    created_at: new Date().toISOString(),
    customer_name: 'Demo Customer',
    customer_email: 'customer@novacart.dev',
  },
];

export function isDemoStoreMode() {
  return demoMode;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('nc_token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data as T;
}

export async function loginUser(email: string, password: string): Promise<{ token: string; user: User }> {
  try {
    const res = await request<{ token: string; user: User }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    demoMode = false;
    return res;
  } catch (err) {
    if (email === 'admin@novacart.dev' || email === 'customer@novacart.dev') {
      demoMode = true;
      const role = email === 'admin@novacart.dev' ? 'admin' : 'customer';
      return {
        token: 'novacart-demo-token',
        user: {
          id: role === 'admin' ? 1 : 2,
          name: role === 'admin' ? 'Store Admin' : 'Demo Customer',
          email,
          role,
        },
      };
    }
    throw err;
  }
}

export async function fetchProducts(params: { search: string; category: string; sort: string }): Promise<Product[]> {
  if (demoMode || !localStorage.getItem('nc_token')) {
    try {
      const qs = new URLSearchParams(params);
      const res = await request<{ products: Product[] }>(`/products?${qs.toString()}`);
      return res.products;
    } catch {
      demoMode = true;
      let list = [...demoProducts];
      if (params.search.trim()) {
        const q = params.search.toLowerCase();
        list = list.filter((p) => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q));
      }
      if (params.category !== 'All') {
        list = list.filter((p) => p.category === params.category);
      }
      if (params.sort === 'price_asc') list.sort((a, b) => a.price - b.price);
      if (params.sort === 'price_desc') list.sort((a, b) => b.price - a.price);
      return list;
    }
  }
  const qs = new URLSearchParams(params);
  const res = await request<{ products: Product[] }>(`/products?${qs.toString()}`);
  return res.products;
}

export async function createProduct(payload: Omit<Product, 'id'>): Promise<Product> {
  if (demoMode) {
    const product: Product = { id: Date.now(), ...payload };
    demoProducts = [product, ...demoProducts];
    return product;
  }
  const res = await request<{ product: Product }>('/products', { method: 'POST', body: JSON.stringify(payload) });
  return res.product;
}

export async function deleteProduct(id: number): Promise<void> {
  if (demoMode) {
    demoProducts = demoProducts.filter((p) => p.id !== id);
    return;
  }
  await request(`/products/${id}`, { method: 'DELETE' });
}

export async function fetchOrders(): Promise<Order[]> {
  if (demoMode) return [...demoOrders];
  const res = await request<{ orders: Order[] }>('/orders');
  return res.orders;
}

export async function placeOrder(payload: {
  items: { product_id: number; quantity: number }[];
  shipping_address: string;
  payment_method: string;
}): Promise<Order> {
  if (demoMode) {
    let total = 0;
    for (const item of payload.items) {
      const prod = demoProducts.find((p) => p.id === item.product_id);
      if (prod) {
        total += prod.price * item.quantity;
        prod.stock = Math.max(0, prod.stock - item.quantity);
      }
    }
    const order: Order = {
      id: Math.floor(1000 + Math.random() * 9000),
      user_id: 2,
      total_amount: total,
      status: 'Pending',
      payment_method: payload.payment_method,
      shipping_address: payload.shipping_address,
      created_at: new Date().toISOString(),
      customer_name: 'Demo Customer',
    };
    demoOrders = [order, ...demoOrders];
    return order;
  }
  const res = await request<{ order: Order }>('/orders', { method: 'POST', body: JSON.stringify(payload) });
  return res.order;
}

export async function updateOrderStatus(id: number, status: OrderStatus): Promise<Order> {
  if (demoMode) {
    demoOrders = demoOrders.map((o) => (o.id === id ? { ...o, status } : o));
    return demoOrders.find((o) => o.id === id)!;
  }
  const res = await request<{ order: Order }>(`/orders/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
  return res.order;
}
