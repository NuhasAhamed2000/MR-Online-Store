import { PackageCheck, X } from 'lucide-react';
import { OrderRecord } from '../types';
import { formatLKR } from '../utils/currency';

interface OrdersModalProps {
  orders: OrderRecord[];
  onClose: () => void;
}

export function OrdersModal({ orders, onClose }: OrdersModalProps) {
  return (
    <div className="overlay-backdrop centered" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-panel" style={{ width: 'min(640px, 100%)' }} onClick={(e) => e.stopPropagation()}>
        <div className="panel-header">
          <h3>Order History ({orders.length})</h3>
          <button type="button" className="close-btn" onClick={onClose} aria-label="Close orders">
            <X size={18} />
          </button>
        </div>

        <div className="panel-body">
          {orders.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--ink-secondary)' }}>
              <PackageCheck size={38} strokeWidth={1.3} style={{ margin: '0 auto 0.85rem' }} />
              <p style={{ margin: '0 0 0.35rem', fontWeight: 600, color: 'var(--ink-primary)' }}>
                No orders placed yet
              </p>
              <p style={{ margin: 0, fontSize: '0.86rem' }}>
                Completed orders from your session will appear here.
              </p>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '1rem' }}>
              {orders.map((order) => (
                <div
                  key={order.id}
                  style={{
                    border: '1px solid var(--border-subtle)',
                    borderRadius: '14px',
                    padding: '1rem 1.15rem',
                    background: 'var(--bg-canvas)',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: '0.5rem',
                      marginBottom: '0.65rem',
                    }}
                  >
                    <div>
                      <strong>{order.id}</strong>
                      <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                        {order.createdAt}
                      </div>
                    </div>
                    <span
                      style={{
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        color: 'var(--success)',
                        background: '#E7F3EC',
                        padding: '0.25rem 0.7rem',
                        borderRadius: '999px',
                        height: 'fit-content',
                      }}
                    >
                      {order.syncedToCloud ? 'Synced to Firebase' : 'Confirmed'}
                    </span>
                  </div>

                  <div style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)', marginBottom: '0.6rem' }}>
                    {order.items.map((item) => `${item.quantity}× ${item.name}`).join(', ')}
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '0.86rem',
                      borderTop: '1px solid var(--border-subtle)',
                      paddingTop: '0.55rem',
                    }}
                  >
                    <span style={{ color: 'var(--ink-muted)' }}>
                      Ship to {order.city} ({order.shippingMethod})
                    </span>
                    <strong>{formatLKR(order.total)}</strong>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
