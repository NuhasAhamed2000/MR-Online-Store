import { useState } from 'react';
import { ArrowRight, Minus, Plus, ShoppingBag, Tag, Trash2, X } from 'lucide-react';
import { FREE_SHIPPING_THRESHOLD, PROMO_CODES } from '../data/products';
import { CartItem } from '../types';
import { formatLKR } from '../utils/currency';

interface CartDrawerProps {
  items: CartItem[];
  promoCode: string | null;
  onApplyPromo: (code: string | null) => { ok: boolean; message: string };
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onCheckout: () => void;
  onClose: () => void;
}

export function CartDrawer({
  items,
  promoCode,
  onApplyPromo,
  onUpdateQty,
  onRemoveItem,
  onCheckout,
  onClose,
}: CartDrawerProps) {
  const [promoInput, setPromoInput] = useState(promoCode ?? '');
  const [promoFeedback, setPromoFeedback] = useState<string | null>(null);

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const promoRate = promoCode ? PROMO_CODES[promoCode]?.rate ?? 0 : 0;
  const discount = Math.round(subtotal * promoRate);
  const afterDiscount = Math.max(0, subtotal - discount);
  const freeShippingRemaining = Math.max(0, FREE_SHIPPING_THRESHOLD - afterDiscount);
  const progressPct = Math.min(100, (afterDiscount / FREE_SHIPPING_THRESHOLD) * 100);

  const handlePromoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onApplyPromo(promoInput.trim().toUpperCase() || null);
    setPromoFeedback(res.message);
  };

  return (
    <div className="overlay-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <aside className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="panel-header">
          <h3>Your Cart ({items.reduce((s, i) => s + i.quantity, 0)})</h3>
          <button type="button" className="close-btn" onClick={onClose} aria-label="Close cart">
            <X size={18} />
          </button>
        </div>

        <div className="panel-body">
          {items.length > 0 && (
            <div className="shipping-meter">
              {freeShippingRemaining === 0 ? (
                <span>
                  You unlocked <strong>Free Express Shipping</strong>!
                </span>
              ) : (
                <span>
                  Add <strong>{formatLKR(freeShippingRemaining)}</strong> more for free express
                  shipping
                </span>
              )}
              <div className="meter-track">
                <div className="meter-fill" style={{ width: `${progressPct}%` }} />
              </div>
            </div>
          )}

          {items.length === 0 ? (
            <div
              style={{
                textAlign: 'center',
                padding: '3.5rem 1rem',
                color: 'var(--ink-secondary)',
              }}
            >
              <ShoppingBag size={40} strokeWidth={1.3} style={{ margin: '0 auto 0.9rem' }} />
              <p style={{ margin: '0 0 1rem', fontWeight: 600, color: 'var(--ink-primary)' }}>
                Your shopping cart is empty
              </p>
              <button type="button" className="btn btn-primary" onClick={onClose}>
                Continue Shopping
              </button>
            </div>
          ) : (
            <div>
              {items.map((item) => (
                <div key={item.key} className="cart-item">
                  <img src={item.image} alt={item.name} />
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                      <strong style={{ fontSize: '0.92rem' }}>{item.name}</strong>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.key)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: 'var(--ink-muted)',
                          cursor: 'pointer',
                          padding: 2,
                        }}
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>

                    <div style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)' }}>
                      {item.variantName}
                      {item.size ? ` • ${item.size}` : ''}
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginTop: '0.3rem',
                      }}
                    >
                      <div className="qty-control">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.key, -1)}
                          aria-label="Decrease quantity"
                        >
                          <Minus size={13} />
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.key, 1)}
                          aria-label="Increase quantity"
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                      <strong>{formatLKR(item.price * item.quantity)}</strong>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="panel-footer">
            <form onSubmit={handlePromoSubmit} style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.65rem' }}>
              <div
                style={{
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  background: '#fff',
                  border: '1px solid var(--border-strong)',
                  borderRadius: '999px',
                  padding: '0 0.85rem',
                }}
              >
                <Tag size={14} color="#8a847c" />
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="Promo code (MR10 / WELCOME15)"
                  style={{
                    border: 'none',
                    outline: 'none',
                    background: 'transparent',
                    fontSize: '0.82rem',
                    width: '100%',
                    padding: '0.55rem 0',
                  }}
                />
              </div>
              <button type="submit" className="btn btn-outline" style={{ padding: '0.55rem 1rem' }}>
                Apply
              </button>
            </form>

            {promoFeedback && (
              <div
                style={{
                  fontSize: '0.78rem',
                  marginBottom: '0.75rem',
                  color: promoCode ? 'var(--success)' : 'var(--danger)',
                  fontWeight: 600,
                }}
              >
                {promoFeedback}
              </div>
            )}

            <div style={{ display: 'grid', gap: '0.38rem', fontSize: '0.88rem', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--ink-secondary)' }}>Subtotal</span>
                <span>{formatLKR(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--success)' }}>
                  <span>Discount ({promoCode})</span>
                  <span>−{formatLKR(discount)}</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--ink-secondary)' }}>Shipping</span>
                <span>{freeShippingRemaining === 0 ? 'Free' : 'Calculated at checkout'}</span>
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '1.04rem',
                  fontWeight: 700,
                  paddingTop: '0.45rem',
                  borderTop: '1px solid var(--border-subtle)',
                }}
              >
                <span>Estimated Total</span>
                <span>{formatLKR(afterDiscount)}</span>
              </div>
            </div>

            <button
              type="button"
              className="btn btn-primary"
              style={{ width: '100%' }}
              onClick={onCheckout}
            >
              Proceed to Checkout <ArrowRight size={17} />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
