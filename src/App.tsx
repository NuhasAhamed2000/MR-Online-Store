import { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Search } from 'lucide-react';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { Navbar } from './components/Navbar';
import { OrdersModal } from './components/OrdersModal';
import { ProductCard } from './components/ProductCard';
import { ProductModal } from './components/ProductModal';
import { WishlistDrawer } from './components/WishlistDrawer';
import { CATEGORIES, PRODUCTS, PROMO_CODES } from './data/products';
import { trackStoreEvent } from './lib/firebase';
import { CartItem, Category, OrderRecord, Product, SortOption } from './types';

function loadStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeCategory, setActiveCategory] = useState<Category>('All');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [cart, setCart] = useState<CartItem[]>(() => loadStorage('mr_store_cart_fleeticc', []));
  const [wishlist, setWishlist] = useState<string[]>(() =>
    loadStorage('mr_store_wishlist_fleeticc', [])
  );
  const [orders, setOrders] = useState<OrderRecord[]>(() =>
    loadStorage('mr_store_orders_fleeticc', [])
  );
  const [promoCode, setPromoCode] = useState<string | null>(null);

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [ordersOpen, setOrdersOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem('mr_store_cart_fleeticc', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('mr_store_wishlist_fleeticc', JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    localStorage.setItem('mr_store_orders_fleeticc', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = (message: string) => setToast(message);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = PRODUCTS.filter((product) => {
      const matchesCat = activeCategory === 'All' || product.category === activeCategory;
      const matchesQuery =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.subtitle.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query);
      return matchesCat && matchesQuery;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'rating-desc') return b.rating - a.rating;
      return Number(Boolean(b.featured)) - Number(Boolean(a.featured));
    });
  }, [activeCategory, sortBy, searchQuery]);

  const addToCart = (product: Product, variantIdx = 0, size?: string, quantity = 1) => {
    const variant = product.variants[variantIdx] ?? product.variants[0];
    const resolvedSize = size ?? (product.sizes ? product.sizes[0] : undefined);
    const key = `${product.id}__${variant.name}__${resolvedSize ?? ''}`;

    setCart((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + quantity } : item
        );
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
          variantName: variant.name,
          variantHex: variant.hex,
          size: resolvedSize,
          quantity,
        },
      ];
    });
    showToast(`Added ${product.name} to cart`);
    void trackStoreEvent('add_to_cart', {
      item_id: product.id,
      item_name: product.name,
      value: product.price * quantity,
      currency: 'LKR',
    });
  };

  const updateCartQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => (item.key === key ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0)
    );
  };

  const removeCartItem = (key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  };

  const toggleWishlist = (productId: string) => {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      const next = exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      showToast(exists ? 'Removed from saved items' : 'Saved to wishlist');
      if (!exists) {
        void trackStoreEvent('add_to_wishlist', { item_id: productId });
      }
      return next;
    });
  };

  const handleApplyPromo = (code: string | null): { ok: boolean; message: string } => {
    if (!code) {
      setPromoCode(null);
      return { ok: true, message: 'Promo code cleared.' };
    }
    if (PROMO_CODES[code]) {
      setPromoCode(code);
      return { ok: true, message: `Applied ${code}: ${PROMO_CODES[code].label}` };
    }
    return { ok: false, message: 'Invalid code. Try MR10 or WELCOME15.' };
  };

  const handleCompleteOrder = (order: OrderRecord) => {
    setOrders((prev) => [order, ...prev]);
    setCart([]);
    setPromoCode(null);
  };

  const wishlistedProducts = useMemo(
    () => PRODUCTS.filter((p) => wishlist.includes(p.id)),
    [wishlist]
  );

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div>
      <Navbar
        activeCategory={activeCategory}
        onSelectCategory={setActiveCategory}
        cartCount={totalCartItems}
        wishlistCount={wishlist.length}
        ordersCount={orders.length}
        searchOpen={searchOpen}
        onToggleSearch={() => setSearchOpen((o) => !o)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenCart={() => setCartOpen(true)}
        onOpenWishlist={() => setWishlistOpen(true)}
        onOpenOrders={() => setOrdersOpen(true)}
        mobileNavOpen={mobileNavOpen}
        onToggleMobileNav={() => setMobileNavOpen((o) => !o)}
      />

      <main>
        <Hero
          onShopNow={() => {
            setActiveCategory('All');
            document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
          }}
          onExploreBestSellers={() => {
            setSortBy('rating-desc');
            setActiveCategory('All');
            document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
          }}
          onQuickInspect={(productId) => {
            const match = PRODUCTS.find((p) => p.id === productId);
            if (match) setSelectedProduct(match);
          }}
        />

        <section id="catalog" className="catalog-section">
          <div className="container">
            <div className="section-header">
              <div>
                <h2 className="section-title">Fleeticc GPS Trackers</h2>
                <p className="section-subtitle">
                  Showing {filteredProducts.length} of {PRODUCTS.length} TRCSL-approved devices
                </p>
              </div>
            </div>

            <div className="filter-toolbar">
              <div className="category-pills" role="tablist" aria-label="Filter by category">
                {CATEGORIES.map((category) => (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={activeCategory === category}
                    className={`category-pill ${activeCategory === category ? 'active' : ''}`}
                    onClick={() => setActiveCategory(category)}
                  >
                    {category}
                  </button>
                ))}
              </div>

              <div className="toolbar-controls">
                <div className="inline-search">
                  <Search size={15} color="#8a847c" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter products..."
                    aria-label="Filter products"
                  />
                </div>

                <select
                  className="sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  aria-label="Sort products"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="rating-desc">Top Rated</option>
                </select>
              </div>
            </div>

            {filteredProducts.length === 0 ? (
              <div
                style={{
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-md)',
                  padding: '3rem 1.5rem',
                  textAlign: 'center',
                }}
              >
                <p style={{ margin: '0 0 1rem', fontWeight: 600 }}>
                  No products matched “{searchQuery}” in {activeCategory}.
                </p>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => {
                    setActiveCategory('All');
                    setSearchQuery('');
                  }}
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="product-grid">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    isWishlisted={wishlist.includes(product.id)}
                    onToggleWishlist={toggleWishlist}
                    onOpenDetail={(p) => {
                      setSelectedProduct(p);
                      void trackStoreEvent('view_item', {
                        item_id: p.id,
                        item_name: p.name,
                        value: p.price,
                        currency: 'LKR',
                      });
                    }}
                    onQuickAdd={(p, variantIndex) => addToCart(p, variantIndex)}
                  />
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="container">
          <div className="promo-banner">
            <div>
              <h3>Save 15% on your first Fleeticc GPS order</h3>
              <p>
                Apply code WELCOME15 at checkout or click to copy it now. Every device includes your
                1st year of Fleeticc web &amp; mobile tracking subscription free.
              </p>
            </div>
            <button
              type="button"
              className="promo-code-chip"
              onClick={() => {
                navigator.clipboard?.writeText('WELCOME15').catch(() => {});
                setPromoCode('WELCOME15');
                showToast('Code WELCOME15 copied & applied to cart');
              }}
            >
              <span>WELCOME15</span>
              <Copy size={16} />
            </button>
          </div>
        </section>
      </main>

      <Footer onSelectCategory={setActiveCategory} onNotify={showToast} />

      {selectedProduct && (
        <ProductModal
          product={selectedProduct}
          isWishlisted={wishlist.includes(selectedProduct.id)}
          onClose={() => setSelectedProduct(null)}
          onToggleWishlist={toggleWishlist}
          onAddToCart={addToCart}
        />
      )}

      {cartOpen && (
        <CartDrawer
          items={cart}
          promoCode={promoCode}
          onApplyPromo={handleApplyPromo}
          onUpdateQty={updateCartQty}
          onRemoveItem={removeCartItem}
          onCheckout={() => {
            setCartOpen(false);
            setCheckoutOpen(true);
            void trackStoreEvent('begin_checkout', {
              value: cart.reduce((sum, i) => sum + i.price * i.quantity, 0),
              currency: 'LKR',
            });
          }}
          onClose={() => setCartOpen(false)}
        />
      )}

      {wishlistOpen && (
        <WishlistDrawer
          products={wishlistedProducts}
          onClose={() => setWishlistOpen(false)}
          onRemove={toggleWishlist}
          onMoveToCart={(product) => {
            addToCart(product, 0);
            setWishlistOpen(false);
            setCartOpen(true);
          }}
        />
      )}

      {checkoutOpen && (
        <CheckoutModal
          items={cart}
          promoCode={promoCode}
          onClose={() => setCheckoutOpen(false)}
          onCompleteOrder={handleCompleteOrder}
        />
      )}

      {ordersOpen && <OrdersModal orders={orders} onClose={() => setOrdersOpen(false)} />}

      {toast && (
        <div className="toast-pill" role="status" aria-live="polite">
          <Check size={16} color="#82E0AA" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
