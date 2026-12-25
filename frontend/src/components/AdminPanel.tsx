import { FormEvent, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type { Order, OrderStatus, Product } from '../types';

interface AdminPanelProps {
  products: Product[];
  orders: Order[];
  onAddProduct: (payload: Omit<Product, 'id'>) => Promise<void>;
  onDeleteProduct: (id: number) => Promise<void>;
  onUpdateOrderStatus: (orderId: number, status: OrderStatus) => Promise<void>;
}

const ORDER_STATUSES: OrderStatus[] = ['Pending', 'Processing', 'Shipped', 'Delivered'];

export function AdminPanel({
  products,
  orders,
  onAddProduct,
  onDeleteProduct,
  onUpdateOrderStatus,
}: AdminPanelProps) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Workspace');
  const [price, setPrice] = useState('99');
  const [stock, setStock] = useState('15');
  const [description, setDescription] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    await onAddProduct({
      name: name.trim(),
      description: description.trim() || 'Premium tech accessory built for everyday productivity.',
      category,
      price: Number(price) || 0,
      stock: Number(stock) || 0,
      image_url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600',
    });
    setName('');
    setDescription('');
  };

  return (
    <div className="space-y-8">
      {/* Add Product Form */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-base font-bold">Add New Product</h2>
        <form onSubmit={handleSubmit} className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Product Name"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-600 dark:border-slate-700 dark:bg-slate-950"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-600 dark:border-slate-700 dark:bg-slate-950"
          >
            <option value="Audio">Audio</option>
            <option value="Workspace">Workspace</option>
            <option value="Wearables">Wearables</option>
            <option value="Accessories">Accessories</option>
          </select>
          <input
            type="number"
            min={0}
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="Price ($)"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-600 dark:border-slate-700 dark:bg-slate-950"
          />
          <input
            type="number"
            min={0}
            value={stock}
            onChange={(e) => setStock(e.target.value)}
            placeholder="Stock"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-600 dark:border-slate-700 dark:bg-slate-950"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
          >
            <Plus className="h-4 w-4" />
            <span>Add Product</span>
          </button>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short description (optional)"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-600 sm:col-span-2 lg:col-span-5 dark:border-slate-700 dark:bg-slate-950"
          />
        </form>
      </section>

      {/* Manage Orders */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-base font-bold">Manage Orders ({orders.length})</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500 dark:border-slate-800">
                <th className="py-2.5 pr-4">Order #</th>
                <th className="py-2.5 pr-4">Address</th>
                <th className="py-2.5 pr-4">Total</th>
                <th className="py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {orders.map((order) => (
                <tr key={order.id}>
                  <td className="py-3 pr-4 font-semibold">#{order.id}</td>
                  <td className="py-3 pr-4 text-xs text-slate-500">{order.shipping_address}</td>
                  <td className="py-3 pr-4 font-bold">${order.total_amount}</td>
                  <td className="py-3">
                    <select
                      value={order.status}
                      onChange={(e) => onUpdateOrderStatus(order.id, e.target.value as OrderStatus)}
                      className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-semibold dark:border-slate-700 dark:bg-slate-950"
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Inventory List */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-base font-bold">Product Inventory ({products.length})</h2>
        <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
          {products.map((product) => (
            <div key={product.id} className="flex items-center justify-between py-2.5 text-sm">
              <div>
                <span className="font-semibold">{product.name}</span>
                <span className="ml-2 text-xs text-slate-500">
                  ({product.category} · ${product.price} · Stock: {product.stock})
                </span>
              </div>
              <button
                type="button"
                onClick={() => onDeleteProduct(product.id)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
