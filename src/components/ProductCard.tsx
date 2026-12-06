import { useState } from 'react';
import { Heart, Plus, Star } from 'lucide-react';
import { Product } from '../types';
import { formatLKR } from '../utils/currency';

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  onToggleWishlist: (productId: string) => void;
  onOpenDetail: (product: Product) => void;
  onQuickAdd: (product: Product, variantIndex: number) => void;
}

export function ProductCard({
  product,
  isWishlisted,
  onToggleWishlist,
  onOpenDetail,
  onQuickAdd,
}: ProductCardProps) {
  const [selectedVariant, setSelectedVariant] = useState(0);

  return (
    <article className="product-card">
      <div className="product-media" onClick={() => onOpenDetail(product)}>
        <img src={product.image} alt={product.name} loading="lazy" />
        {product.badge && <span className="product-badge">{product.badge}</span>}
        <button
          type="button"
          className={`wishlist-float ${isWishlisted ? 'active' : ''}`}
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist(product.id);
          }}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
        >
          <Heart size={17} fill={isWishlisted ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="product-body">
        <div className="product-meta-row">
          <span>{product.category}</span>
          <span className="rating-pill">
            <Star size={13} fill="#D9822B" color="#D9822B" />
            {product.rating.toFixed(1)} ({product.reviewCount})
          </span>
        </div>

        <h3 className="product-title" onClick={() => onOpenDetail(product)}>
          {product.name}
        </h3>
        <p className="product-subtitle">{product.subtitle}</p>

        <div className="swatch-row" aria-label="Color options">
          {product.variants.map((variant, idx) => (
            <button
              key={variant.name}
              type="button"
              title={variant.name}
              aria-label={`Select ${variant.name}`}
              className={`swatch-dot ${selectedVariant === idx ? 'selected' : ''}`}
              style={{ backgroundColor: variant.hex }}
              onClick={() => setSelectedVariant(idx)}
            />
          ))}
          <span style={{ fontSize: '0.75rem', color: 'var(--ink-muted)', marginLeft: '0.25rem' }}>
            {product.variants[selectedVariant].name}
          </span>
        </div>

        <div className="product-footer">
          <div className="price-group">
            <span className="price-current">{formatLKR(product.price)}</span>
            {product.originalPrice && (
              <span className="price-old">{formatLKR(product.originalPrice)}</span>
            )}
          </div>

          <button
            type="button"
            className="add-btn"
            onClick={() => onQuickAdd(product, selectedVariant)}
          >
            <Plus size={15} /> Add to Cart
          </button>
        </div>
      </div>
    </article>
  );
}
