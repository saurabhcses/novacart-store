import { useCallback, useEffect, useState } from 'react';
import {
  LogOut,
  Moon,
  Package,
  Search,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Store,
  Sun,
  UserCheck,
} from 'lucide-react';
import {
  createProduct,
  deleteProduct,
  fetchOrders,
  fetchProducts,
  isDemoStoreMode,
  loginUser,
  placeOrder,
  updateOrderStatus,
} from './api';
import { AdminPanel } from './components/AdminPanel';
import { CartDrawer } from './components/CartDrawer';
import type { CartItem, Order, OrderStatus, Product, User } from './types';

const CATEGORIES = ['All', 'Audio', 'Workspace', 'Wearables', 'Accessories'];

const ORDER_BADGE: Record<OrderStatus, string> = {
  Pending: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
  Processing: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300',
  Shipped: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-950 dark:text-cyan-300',
  Delivered: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
};

export default function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [user, setUser] = useState<User | null>(() => {
    const raw = localStorage.getItem('nc_user');
    return raw ? (JSON.parse(raw) as User) : null;
  });

  const [tab, setTab] = useState<'store' | 'orders' | 'admin'>('store');
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState('default');
  const [toast, setToast] = useState('');

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const loadProducts = useCallback(async () => {
    const list = await fetchProducts({ search, category, sort });
    setProducts(list);
  }, [search, category, sort]);

  const loadOrders = useCallback(async () => {
    if (!user) return;
    const list = await fetchOrders();
    setOrders(list);
  }, [user]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleQuickLogin = async (email: string, password: string) => {
    const res = await loginUser(email, password);
    localStorage.setItem('nc_token', res.token);
    localStorage.setItem('nc_user', JSON.stringify(res.user));
    setUser(res.user);
    showToast(`Signed in as ${res.user.name}`);
  };

  const handleLogout = () => {
    localStorage.removeItem('nc_token');
    localStorage.removeItem('nc_user');
    setUser(null);
    setTab('store');
  };

  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, quantity: Math.min(product.stock, i.quantity + 1) } : i
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
    showToast(`${product.name} added to cart`);
  };

  const updateCartQty = (productId: number, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) => (i.product.id === productId ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0)
    );
  };

  const handleCheckout = async (shippingAddress: string, paymentMethod: string) => {
    if (!user) {
      await handleQuickLogin('customer@novacart.dev', 'Customer@1234');
    }
    const order = await placeOrder({
      items: cart.map((i) => ({ product_id: i.product.id, quantity: i.quantity })),
      shipping_address: shippingAddress,
      payment_method: paymentMethod,
    });
    setCart([]);
    setCartOpen(false);
    setTab('orders');
    await Promise.all([loadOrders(), loadProducts()]);
    showToast(`Order #${order.id} placed successfully!`);
  };

  const cartCount = cart.reduce((s, i) => s + i.quantity, 0);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <ShoppingBag className="h-4 w-4" />
            </span>
            <span className="text-base font-bold">NovaCart</span>
            {isDemoStoreMode() && (
              <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                Demo Mode
              </span>
            )}
          </div>

          <nav className="flex items-center gap-1.5 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setTab('store')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 ${
                tab === 'store' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              <Store className="h-3.5 w-3.5" />
              <span>Store</span>
            </button>
            {user && (
              <button
                type="button"
                onClick={() => setTab('orders')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 ${
                  tab === 'orders' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <Package className="h-3.5 w-3.5" />
                <span>Orders ({orders.length})</span>
              </button>
            )}
            {user?.role === 'admin' && (
              <button
                type="button"
                onClick={() => setTab('admin')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 ${
                  tab === 'admin' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Admin</span>
              </button>
            )}
          </nav>

          <div className="flex items-center gap-2">
            {!user ? (
              <>
                <button
                  type="button"
                  onClick={() => handleQuickLogin('customer@novacart.dev', 'Customer@1234')}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-semibold hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
                >
                  <UserCheck className="h-3.5 w-3.5" />
                  <span>Demo Customer</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickLogin('admin@novacart.dev', 'Admin@1234')}
                  className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-900 dark:bg-indigo-950 dark:text-indigo-300"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>Demo Admin</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-semibold hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>{user.role}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="relative inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500"
            >
              <ShoppingCart className="h-3.5 w-3.5" />
              <span>{cartCount}</span>
            </button>

            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              aria-label="Toggle theme"
              className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        {toast && (
          <div className="mb-5 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-xs font-semibold text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-300">
            {toast}
          </div>
        )}

        {tab === 'store' && (
          <div className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                      category === cat
                        ? 'bg-indigo-600 text-white'
                        : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="flex gap-2">
                <div className="relative flex-1 sm:w-56">
                  <Search className="absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search products..."
                    className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-xs outline-none focus:border-indigo-600 dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-indigo-600 dark:border-slate-700 dark:bg-slate-900"
                >
                  <option value="default">Featured</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                </select>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
                <div
                  key={product.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
                >
                  <img
                    src={product.image_url}
                    alt={product.name}
                    className="h-48 w-full object-cover"
                  />
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                          {product.category}
                        </span>
                        <span className="text-slate-500">
                          {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                        </span>
                      </div>
                      <h3 className="mt-1.5 text-base font-bold">{product.name}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                        {product.description}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
                      <span className="text-lg font-extrabold">${product.price}</span>
                      <button
                        type="button"
                        disabled={product.stock <= 0}
                        onClick={() => addToCart(product)}
                        className="rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-40"
                      >
                        Add to Cart
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'orders' && (
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-base font-bold">Order History</h2>
            {orders.length === 0 ? (
              <p className="py-10 text-center text-xs text-slate-500">No orders placed yet.</p>
            ) : (
              <div className="mt-4 space-y-3">
                {orders.map((order) => (
                  <div
                    key={order.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800"
                  >
                    <div>
                      <div className="text-sm font-bold">Order #{order.id}</div>
                      <div className="text-xs text-slate-500">
                        {order.shipping_address} · {order.payment_method}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-extrabold">${order.total_amount}</span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          ORDER_BADGE[order.status]
                        }`}
                      >
                        {order.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'admin' && user?.role === 'admin' && (
          <AdminPanel
            products={products}
            orders={orders}
            onAddProduct={async (payload) => {
              await createProduct(payload);
              await loadProducts();
              showToast('Product added!');
            }}
            onDeleteProduct={async (id) => {
              await deleteProduct(id);
              await loadProducts();
              showToast('Product deleted!');
            }}
            onUpdateOrderStatus={async (id, status) => {
              await updateOrderStatus(id, status);
              await loadOrders();
              showToast(`Order #${id} updated to ${status}`);
            }}
          />
        )}
      </main>

      <CartDrawer
        open={cartOpen}
        items={cart}
        onClose={() => setCartOpen(false)}
        onUpdateQty={updateCartQty}
        onRemove={(id) => setCart((prev) => prev.filter((i) => i.product.id !== id))}
        onCheckout={handleCheckout}
      />
    </div>
  );
}
