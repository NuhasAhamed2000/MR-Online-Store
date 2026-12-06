import { Heart, Menu, PackageCheck, Search, ShoppingBag, X } from 'lucide-react';
import { CATEGORIES, FREE_SHIPPING_THRESHOLD } from '../data/products';
import { Category } from '../types';
import { formatLKR } from '../utils/currency';

interface NavbarProps {
  activeCategory: Category;
  onSelectCategory: (cat: Category) => void;
  cartCount: number;
  wishlistCount: number;
  ordersCount: number;
  searchOpen: boolean;
  onToggleSearch: () => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onOpenCart: () => void;
  onOpenWishlist: () => void;
  onOpenOrders: () => void;
  mobileNavOpen: boolean;
  onToggleMobileNav: () => void;
}

export function Navbar({
  activeCategory,
  onSelectCategory,
  cartCount,
  wishlistCount,
  ordersCount,
  searchOpen,
  onToggleSearch,
  searchQuery,
  onSearchChange,
  onOpenCart,
  onOpenWishlist,
  onOpenOrders,
  mobileNavOpen,
  onToggleMobileNav,
}: NavbarProps) {
  const handleCategoryClick = (cat: Category) => {
    onSelectCategory(cat);
    const catalogEl = document.getElementById('catalog');
    if (catalogEl) {
      catalogEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      <div className="announcement-bar">
        Free islandwide express shipping on orders over{' '}
        <span>{formatLKR(FREE_SHIPPING_THRESHOLD)}</span> • Use code <span>MR10</span> for 10% off
        storewide
      </div>

      <header className="site-header">
        <div className="container header-inner">
          <a href="#top" className="brand-mark">
            <span className="brand-monogram">MR</span>
            <span>MR Online Store</span>
          </a>

          <nav className="nav-links" aria-label="Primary categories">
            {CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                className={`nav-link-btn ${activeCategory === category ? 'active' : ''}`}
                onClick={() => handleCategoryClick(category)}
              >
                {category}
              </button>
            ))}
          </nav>

          <div className="header-actions">
            <button
              type="button"
              className="icon-btn"
              onClick={onToggleSearch}
              aria-label="Toggle search"
            >
              <Search size={17} />
              <span className="btn-label">Search</span>
            </button>

            <button
              type="button"
              className="icon-btn"
              onClick={onOpenOrders}
              aria-label="View orders"
            >
              <PackageCheck size={17} />
              <span className="btn-label">Orders</span>
              {ordersCount > 0 && <span className="count-badge">{ordersCount}</span>}
            </button>

            <button
              type="button"
              className="icon-btn"
              onClick={onOpenWishlist}
              aria-label="Open saved items"
            >
              <Heart size={17} />
              {wishlistCount > 0 && <span className="count-badge">{wishlistCount}</span>}
            </button>

            <button
              type="button"
              className="icon-btn primary-pill"
              onClick={onOpenCart}
              aria-label="Open shopping cart"
            >
              <ShoppingBag size={17} />
              <span className="btn-label">Cart</span>
              <span className="count-badge">{cartCount}</span>
            </button>

            <button
              type="button"
              className="icon-btn mobile-menu-btn"
              onClick={onToggleMobileNav}
              aria-label="Toggle menu"
            >
              {mobileNavOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {mobileNavOpen && (
          <div
            className="container"
            style={{ paddingBottom: '1rem', display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}
          >
            {CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                className={`category-pill ${activeCategory === category ? 'active' : ''}`}
                onClick={() => {
                  handleCategoryClick(category);
                  onToggleMobileNav();
                }}
              >
                {category}
              </button>
            ))}
          </div>
        )}

        {searchOpen && (
          <div className="search-strip">
            <div className="container search-strip-inner">
              <div className="search-input-wrap">
                <Search size={18} color="#8a847c" />
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Search 1R, 5R, 8R, OBD, 5L fuel tracker..."
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => onSearchChange('')}
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      color: '#8a847c',
                    }}
                    aria-label="Clear search"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
              <button type="button" className="btn btn-outline" onClick={onToggleSearch}>
                Done
              </button>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
