import { useState } from 'react';
import { Check, Heart, ShoppingBag, Star, X } from 'lucide-react';
import { Product } from '../types';
import { formatLKR } from '../utils/currency';

interface ProductModalProps {
  product: Product;
  isWishlisted: boolean;
  onClose: () => void;
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (product: Product, variantIndex: number, size?: string, qty?: number) => void;
}

export function ProductModal({
  product,
  isWishlisted,
  onClose,
  onToggleWishlist,
  onAddToCart,
}: ProductModalProps) {
  const [variantIdx, setVariantIdx] = useState(0);
  const [size, setSize] = useState(product.sizes ? product.sizes[0] : undefined);
  const [qty, setQty] = useState(1);

  return (
    <div className="overlay-backdrop centered" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="panel-header">
          <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--ink-muted)' }}>
            {product.category}
          </span>
          <button type="button" className="close-btn" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        <div className="panel-body">
          <div className="detail-grid">
            <div className="detail-image-box">
              <img src={product.image} alt={product.name} />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <span className="rating-pill">
                  <Star size={14} fill="#D9822B" color="#D9822B" /> {product.rating.toFixed(1)}
                </span>
                <span style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
                  {product.reviewCount} verified reviews
                </span>
                <span
                  style={{
                    marginLeft: 'auto',
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    color: 'var(--success)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.25rem',
                  }}
                >
                  <Check size={14} /> {product.stockCount} in stock
                </span>
              </div>

              <h2
                style={{
                  margin: 0,
                  fontFamily: 'var(--font-serif)',
                  fontSize: '2rem',
                  fontWeight: 400,
                  lineHeight: 1.1,
                }}
              >
                {product.name}
              </h2>

              <div className="price-group">
                <span className="price-current" style={{ fontSize: '1.45rem' }}>
                  {formatLKR(product.price)}
                </span>
                {product.originalPrice && (
                  <span className="price-old" style={{ fontSize: '1rem' }}>
                    {formatLKR(product.originalPrice)}
                  </span>
                )}
              </div>

              <p style={{ margin: 0, color: 'var(--ink-secondary)', fontSize: '0.93rem' }}>
                {product.description}
              </p>

              <div>
                <div style={{ fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.45rem' }}>
                  Finish: <span style={{ color: 'var(--ink-secondary)' }}>{product.variants[variantIdx].name}</span>
                </div>
                <div className="swatch-row">
                  {product.variants.map((variant, idx) => (
                    <button
                      key={variant.name}
                      type="button"
                      className={`swatch-dot ${variantIdx === idx ? 'selected' : ''}`}
                      style={{ backgroundColor: variant.hex, width: 24, height: 24 }}
                      onClick={() => setVariantIdx(idx)}
                      aria-label={variant.name}
                    />
                  ))}
                </div>
              </div>

              {product.sizes && (
                <div>
                  <div style={{ fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.45rem' }}>
                    Option
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    {product.sizes.map((option) => (
                      <button
                        key={option}
                        type="button"
                        className={`category-pill ${size === option ? 'active' : ''}`}
                        style={{ border: '1px solid var(--border-strong)' }}
                        onClick={() => setSize(option)}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', marginTop: '0.4rem' }}>
                <div className="qty-control" style={{ height: 44 }}>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    style={{ width: 38, height: '100%' }}
                  >
                    −
                  </button>
                  <span style={{ minWidth: 30 }}>{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(product.stockCount, q + 1))}
                    aria-label="Increase quantity"
                    style={{ width: 38, height: '100%' }}
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ flex: 1 }}
                  onClick={() => {
                    onAddToCart(product, variantIdx, size, qty);
                    onClose();
                  }}
                >
                  <ShoppingBag size={17} /> Add to Cart • {formatLKR(product.price * qty)}
                </button>

                <button
                  type="button"
                  className="icon-btn"
                  style={{ height: 44, width: 44, padding: 0, justifyContent: 'center' }}
                  onClick={() => onToggleWishlist(product.id)}
                  aria-label="Toggle wishlist"
                >
                  <Heart
                    size={18}
                    color={isWishlisted ? '#B85435' : 'currentColor'}
                    fill={isWishlisted ? '#B85435' : 'none'}
                  />
                </button>
              </div>

              <div className="specs-table">
                {product.specs.map((spec) => (
                  <div key={spec.label} className="spec-row">
                    <span>{spec.label}</span>
                    <span>{spec.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
