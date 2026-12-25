import { FormEvent, useState } from 'react';
import { CreditCard, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import type { CartItem } from '../types';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (productId: number, delta: number) => void;
  onRemove: (productId: number) => void;
  onCheckout: (address: string, paymentMethod: string) => Promise<void>;
}

export function CartDrawer({
  open,
  items,
  onClose,
  onUpdateQty,
  onRemove,
  onCheckout,
}: CartDrawerProps) {
  const [address, setAddress] = useState('221B Tech Park, Bengaluru');
  const [paymentMethod, setPaymentMethod] = useState('Stripe / Razorpay Test');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!open) return null;

  const subtotal = items.reduce((sum, i) => sum + i.product.price * i.quantity, 0);

  const handleCheckout = async (e: FormEvent) => {
    e.preventDefault();
    if (!address.trim()) {
      setError('Shipping address is required.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await onCheckout(address, paymentMethod);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Checkout failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/60 backdrop-blur-xs">
      <div className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div className="flex items-center gap-2 font-bold">
            <ShoppingBag className="h-5 w-5 text-indigo-600" />
            <span>Your Cart ({items.reduce((s, i) => s + i.quantity, 0)})</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-5">
          {items.length === 0 ? (
            <div className="py-16 text-center text-sm text-slate-500">
              Your cart is empty. Add products from the store!
            </div>
          ) : (
            items.map(({ product, quantity }) => (
              <div
                key={product.id}
                className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-800"
              >
                <img
                  src={product.image_url}
                  alt={product.name}
                  className="h-16 w-16 rounded-lg object-cover"
                />
                <div className="flex-1">
                  <div className="text-sm font-semibold">{product.name}</div>
                  <div className="text-xs text-slate-500">${product.price} each</div>
                  <div className="mt-2 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onUpdateQty(product.id, -1)}
                      className="rounded border border-slate-300 p-1 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="text-xs font-bold">{quantity}</span>
                    <button
                      type="button"
                      onClick={() => onUpdateQty(product.id, 1)}
                      className="rounded border border-slate-300 p-1 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onRemove(product.id)}
                  className="rounded-lg p-1.5 text-slate-400 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <form
            onSubmit={handleCheckout}
            className="space-y-3 border-t border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950"
          >
            <div className="flex items-center justify-between text-sm font-bold">
              <span>Total</span>
              <span className="text-lg text-indigo-600 dark:text-indigo-400">
                ${subtotal.toLocaleString()}
              </span>
            </div>

            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Shipping Address *"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-indigo-600 dark:border-slate-700 dark:bg-slate-900"
            />

            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-indigo-600 dark:border-slate-700 dark:bg-slate-900"
            >
              <option value="Stripe / Razorpay Test">Stripe / Razorpay (Test Mode)</option>
              <option value="UPI Test">UPI Test Payment</option>
              <option value="Cash on Delivery">Cash on Delivery</option>
            </select>

            {error && <p className="text-xs font-medium text-red-600">{error}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-60"
            >
              <CreditCard className="h-4 w-4" />
              <span>{submitting ? 'Processing Order...' : 'Complete Test Checkout'}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
