import { useState } from 'react';
import { CheckCircle2, CreditCard, Lock, Truck, X } from 'lucide-react';
import { EXPRESS_SHIPPING_FEE, FREE_SHIPPING_THRESHOLD, PROMO_CODES } from '../data/products';
import { saveOrderToFirestore, trackStoreEvent } from '../lib/firebase';
import { CartItem, OrderRecord } from '../types';
import { formatLKR } from '../utils/currency';

interface CheckoutModalProps {
  items: CartItem[];
  promoCode: string | null;
  onClose: () => void;
  onCompleteOrder: (order: OrderRecord) => void;
}

export function CheckoutModal({
  items,
  promoCode,
  onClose,
  onCompleteOrder,
}: CheckoutModalProps) {
  const [customerName, setCustomerName] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [shippingMethod, setShippingMethod] = useState<'standard' | 'express'>('standard');
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'cod'>('card');
  const [cardLast4, setCardLast4] = useState('4242');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const promoRate = promoCode ? PROMO_CODES[promoCode]?.rate ?? 0 : 0;
  const discount = Math.round(subtotal * promoRate);
  const discountedSubtotal = Math.max(0, subtotal - discount);
  const qualifiesFree = discountedSubtotal >= FREE_SHIPPING_THRESHOLD;
  const shippingCost =
    shippingMethod === 'express' && !qualifiesFree ? EXPRESS_SHIPPING_FEE : 0;
  const total = discountedSubtotal + shippingCost;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    if (!customerName.trim() || !email.trim() || !address.trim() || !city.trim() || !postalCode.trim()) {
      setError('Please complete all shipping fields before placing your order.');
      return;
    }
    if (!email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    setError(null);

    const baseOrder: OrderRecord = {
      id: `MR-${Math.floor(10000 + Math.random() * 90000)}`,
      createdAt: new Date().toLocaleString(),
      customerName: customerName.trim(),
      email: email.trim(),
      address: address.trim(),
      city: city.trim(),
      postalCode: postalCode.trim(),
      shippingMethod,
      paymentMethod,
      items: [...items],
      subtotal,
      discount,
      shippingCost,
      total,
    };

    const syncedToCloud = await saveOrderToFirestore(baseOrder);
    void trackStoreEvent('purchase', {
      transaction_id: baseOrder.id,
      value: baseOrder.total,
      currency: 'LKR',
    });

    const finalOrder: OrderRecord = { ...baseOrder, syncedToCloud };
    setSubmitting(false);
    setConfirmedOrder(finalOrder);
    onCompleteOrder(finalOrder);
  };

  return (
    <div className="overlay-backdrop centered" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="panel-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Lock size={16} color="#246A47" />
            <h3>{confirmedOrder ? 'Order Confirmed' : 'Secure Checkout'}</h3>
          </div>
          <button type="button" className="close-btn" onClick={onClose} aria-label="Close checkout">
            <X size={18} />
          </button>
        </div>

        <div className="panel-body">
          {confirmedOrder ? (
            <div style={{ textAlign: 'center', padding: '1.5rem 0.5rem' }}>
              <CheckCircle2 size={54} color="#246A47" style={{ margin: '0 auto 0.9rem' }} />
              <h2
                style={{
                  margin: '0 0 0.4rem',
                  fontFamily: 'var(--font-serif)',
                  fontSize: '2.1rem',
                  fontWeight: 400,
                }}
              >
                Thank you, {confirmedOrder.customerName}!
              </h2>
              <p style={{ margin: '0 0 1.35rem', color: 'var(--ink-secondary)' }}>
                Order <strong>{confirmedOrder.id}</strong> has been placed. A confirmation summary
                has been saved for <strong>{confirmedOrder.email}</strong>
                {confirmedOrder.syncedToCloud ? ' and synced to Firebase.' : '.'}
              </p>

              <div
                style={{
                  maxWidth: 520,
                  margin: '0 auto 1.5rem',
                  background: 'var(--bg-canvas)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: '14px',
                  padding: '1.1rem',
                  textAlign: 'left',
                  display: 'grid',
                  gap: '0.5rem',
                  fontSize: '0.88rem',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--ink-muted)' }}>Ship to</span>
                  <span>
                    {confirmedOrder.address}, {confirmedOrder.city} {confirmedOrder.postalCode}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--ink-muted)' }}>Items</span>
                  <span>
                    {confirmedOrder.items.reduce((s, i) => s + i.quantity, 0)} item(s)
                  </span>
                </div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontWeight: 700,
                    paddingTop: '0.5rem',
                    borderTop: '1px solid var(--border-subtle)',
                  }}
                >
                  <span>Total Paid</span>
                  <span>{formatLKR(confirmedOrder.total)}</span>
                </div>
              </div>

              <button type="button" className="btn btn-primary" onClick={onClose}>
                Continue Shopping
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="detail-grid">
              <div style={{ display: 'grid', gap: '1rem' }}>
                <h4 style={{ margin: 0, fontSize: '0.96rem' }}>Shipping Details</h4>
                <div className="form-grid">
                  <div className="form-field full">
                    <label htmlFor="checkout-name">Full Name</label>
                    <input
                      id="checkout-name"
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Alex Mercer"
                    />
                  </div>
                  <div className="form-field full">
                    <label htmlFor="checkout-email">Email Address</label>
                    <input
                      id="checkout-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="alex@example.com"
                    />
                  </div>
                  <div className="form-field full">
                    <label htmlFor="checkout-address">Street Address</label>
                    <input
                      id="checkout-address"
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="42 Galle Road, Colombo 03"
                    />
                  </div>
                  <div className="form-field">
                    <label htmlFor="checkout-city">City</label>
                    <input
                      id="checkout-city"
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Colombo"
                    />
                  </div>
                  <div className="form-field">
                    <label htmlFor="checkout-zip">Postal Code</label>
                    <input
                      id="checkout-zip"
                      type="text"
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      placeholder="00300"
                    />
                  </div>
                </div>

                <h4 style={{ margin: '0.4rem 0 0', fontSize: '0.96rem' }}>Delivery Speed</h4>
                <div className="radio-card-group">
                  <label
                    className={`radio-card ${shippingMethod === 'standard' ? 'selected' : ''}`}
                  >
                    <input
                      type="radio"
                      name="shipping"
                      checked={shippingMethod === 'standard'}
                      onChange={() => setShippingMethod('standard')}
                    />
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.86rem' }}>Standard (3–5d)</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)' }}>Free</div>
                    </div>
                  </label>
                  <label
                    className={`radio-card ${shippingMethod === 'express' ? 'selected' : ''}`}
                  >
                    <input
                      type="radio"
                      name="shipping"
                      checked={shippingMethod === 'express'}
                      onChange={() => setShippingMethod('express')}
                    />
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.86rem' }}>Express (1–2d)</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)' }}>
                        {qualifiesFree
                          ? `Free (${formatLKR(FREE_SHIPPING_THRESHOLD)}+)`
                          : formatLKR(EXPRESS_SHIPPING_FEE)}
                      </div>
                    </div>
                  </label>
                </div>

                <h4 style={{ margin: '0.4rem 0 0', fontSize: '0.96rem' }}>Payment Method</h4>
                <div className="radio-card-group">
                  <label className={`radio-card ${paymentMethod === 'card' ? 'selected' : ''}`}>
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === 'card'}
                      onChange={() => setPaymentMethod('card')}
                    />
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.86rem', display: 'flex', gap: 5, alignItems: 'center' }}>
                        <CreditCard size={14} /> Card
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)' }}>
                        Demo Visa •••• {cardLast4}
                      </div>
                    </div>
                  </label>
                  <label className={`radio-card ${paymentMethod === 'cod' ? 'selected' : ''}`}>
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === 'cod'}
                      onChange={() => setPaymentMethod('cod')}
                    />
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.86rem', display: 'flex', gap: 5, alignItems: 'center' }}>
                        <Truck size={14} /> Cash on Delivery
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)' }}>
                        Pay upon arrival
                      </div>
                    </div>
                  </label>
                </div>

                {paymentMethod === 'card' && (
                  <div className="form-field">
                    <label htmlFor="card-last4">Card Number (Demo)</label>
                    <input
                      id="card-last4"
                      type="text"
                      defaultValue="4532 •••• •••• 4242"
                      onChange={(e) => {
                        const digits = e.target.value.replace(/\D/g, '');
                        if (digits.length >= 4) setCardLast4(digits.slice(-4));
                      }}
                    />
                  </div>
                )}

                {error && (
                  <div style={{ color: 'var(--danger)', fontSize: '0.84rem', fontWeight: 600 }}>
                    {error}
                  </div>
                )}
              </div>

              <div
                style={{
                  background: 'var(--bg-canvas)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: '14px',
                  padding: '1.15rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.85rem',
                  height: 'fit-content',
                }}
              >
                <h4 style={{ margin: 0, fontSize: '0.96rem' }}>Order Summary</h4>
                <div style={{ display: 'grid', gap: '0.65rem', maxHeight: 240, overflowY: 'auto' }}>
                  {items.map((item) => (
                    <div
                      key={item.key}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: '0.6rem',
                        fontSize: '0.84rem',
                      }}
                    >
                      <span>
                        {item.quantity} × {item.name}{' '}
                        <span style={{ color: 'var(--ink-muted)' }}>({item.variantName})</span>
                      </span>
                      <strong>{formatLKR(item.price * item.quantity)}</strong>
                    </div>
                  ))}
                </div>

                <div
                  style={{
                    borderTop: '1px solid var(--border-subtle)',
                    paddingTop: '0.75rem',
                    display: 'grid',
                    gap: '0.4rem',
                    fontSize: '0.88rem',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--ink-secondary)' }}>Subtotal</span>
                    <span>{formatLKR(subtotal)}</span>
                  </div>
                  {discount > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--success)' }}>
                      <span>Promo ({promoCode})</span>
                      <span>−{formatLKR(discount)}</span>
                    </div>
                  )}
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--ink-secondary)' }}>Shipping</span>
                    <span>{shippingCost === 0 ? 'Free' : formatLKR(shippingCost)}</span>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '1.08rem',
                      fontWeight: 700,
                      paddingTop: '0.5rem',
                      borderTop: '1px solid var(--border-subtle)',
                    }}
                  >
                    <span>Total</span>
                    <span>{formatLKR(total)}</span>
                  </div>
                </div>

                <button type="submit" className="btn btn-accent" style={{ width: '100%' }} disabled={submitting}>
                  {submitting ? 'Placing Order...' : `Place Order • ${formatLKR(total)}`}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
