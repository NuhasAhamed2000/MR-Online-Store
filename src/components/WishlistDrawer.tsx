import { Heart, ShoppingBag, Trash2, X } from 'lucide-react';
import { Product } from '../types';
import { formatLKR } from '../utils/currency';

interface WishlistDrawerProps {
  products: Product[];
  onClose: () => void;
  onRemove: (productId: string) => void;
  onMoveToCart: (product: Product) => void;
}

export function WishlistDrawer({
  products,
  onClose,
  onRemove,
  onMoveToCart,
}: WishlistDrawerProps) {
  return (
    <div className="overlay-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <aside className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="panel-header">
          <h3>Saved Items ({products.length})</h3>
          <button type="button" className="close-btn" onClick={onClose} aria-label="Close wishlist">
            <X size={18} />
          </button>
        </div>

        <div className="panel-body">
          {products.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3.5rem 1rem', color: 'var(--ink-secondary)' }}>
              <Heart size={38} strokeWidth={1.3} style={{ margin: '0 auto 0.9rem' }} />
              <p style={{ margin: '0 0 0.4rem', fontWeight: 600, color: 'var(--ink-primary)' }}>
                No saved items yet
              </p>
              <p style={{ margin: 0, fontSize: '0.86rem' }}>
                Tap the heart icon on any product to save it here.
              </p>
            </div>
          ) : (
            products.map((product) => (
              <div key={product.id} className="cart-item">
                <img src={product.image} alt={product.name} />
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                    <strong style={{ fontSize: '0.92rem' }}>{product.name}</strong>
                    <button
                      type="button"
                      onClick={() => onRemove(product.id)}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: 'var(--ink-muted)',
                        cursor: 'pointer',
                      }}
                      aria-label={`Remove ${product.name} from saved items`}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                  <div style={{ fontSize: '0.84rem', fontWeight: 700 }}>{formatLKR(product.price)}</div>
                  <button
                    type="button"
                    className="add-btn"
                    style={{ width: 'fit-content', marginTop: '0.2rem' }}
                    onClick={() => onMoveToCart(product)}
                  >
                    <ShoppingBag size={14} /> Move to Cart
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </aside>
    </div>
  );
}
