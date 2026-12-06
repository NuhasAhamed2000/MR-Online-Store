import { ArrowRight, MapPin, RotateCcw, ShieldCheck, Truck } from 'lucide-react';
import { FREE_SHIPPING_THRESHOLD } from '../data/products';
import { formatLKR } from '../utils/currency';

interface HeroProps {
  onShopNow: () => void;
  onExploreBestSellers: () => void;
  onQuickInspect: (productId: string) => void;
}

const HERO_TILES = [
  { id: 'fleeticc-1r', src: '/images/fleeticc/1R-1.png', label: 'Fleeticc 1R', price: formatLKR(9000) },
  { id: 'fleeticc-8r', src: '/images/fleeticc/VT08R-3.png', label: 'Fleeticc 8R Pro', price: formatLKR(16500) },
  { id: 'fleeticc-obd', src: '/images/fleeticc/OBD-3.png', label: 'Fleeticc OBD', price: formatLKR(14500) },
  { id: 'fleeticc-5l-fuel', src: '/images/fleeticc/5L-1.png', label: '5L Fuel Tracker', price: formatLKR(100000) },
];

export function Hero({ onShopNow, onExploreBestSellers, onQuickInspect }: HeroProps) {
  return (
    <section id="top" className="hero-section">
      <div className="container">
        <div className="hero-card">
          <div className="hero-content">
            <span className="eyebrow">
              <MapPin size={14} /> TRCSL Approved GPS • Sri Lanka
            </span>
            <h1 className="hero-title">
              Fleeticc <em>GPS Trackers</em> for every vehicle &amp; fleet.
            </h1>
            <p className="hero-copy">
              Real-time vehicle tracking every 3–10 seconds, geofencing, speed &amp; fuel alerts,
              and 1st-year platform subscription free—built for cars, lorries, and commercial fleets
              across Sri Lanka.
            </p>
            <div className="hero-actions">
              <button type="button" className="btn btn-primary" onClick={onShopNow}>
                Shop Fleeticc Trackers <ArrowRight size={17} />
              </button>
              <button type="button" className="btn btn-outline" onClick={onExploreBestSellers}>
                Compare Top Rated
              </button>
            </div>

            <div className="hero-metrics">
              <div>
                <div className="metric-value">3–10s</div>
                <div className="metric-label">Live GPS updates</div>
              </div>
              <div>
                <div className="metric-value">1st Year Free</div>
                <div className="metric-label">Then Rs. 2,000/yr</div>
              </div>
              <div>
                <div className="metric-value">4–5 hrs</div>
                <div className="metric-label">Backup battery</div>
              </div>
            </div>
          </div>

          <div
            className="hero-visual"
            style={{
              padding: '1.25rem',
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '0.9rem',
              background: '#EFE9E0',
            }}
          >
            {HERO_TILES.map((tile) => (
              <button
                key={tile.id}
                type="button"
                onClick={() => onQuickInspect(tile.id)}
                style={{
                  position: 'relative',
                  border: '1px solid #E2DBD0',
                  borderRadius: '14px',
                  overflow: 'hidden',
                  padding: '0.85rem 0.85rem 2.8rem',
                  background: '#FFFFFF',
                  cursor: 'pointer',
                  aspectRatio: '1 / 1',
                  textAlign: 'left',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <img
                  src={tile.src}
                  alt={tile.label}
                  style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                />
                <span
                  style={{
                    position: 'absolute',
                    left: '0.6rem',
                    right: '0.6rem',
                    bottom: '0.6rem',
                    background: 'rgba(250, 248, 245, 0.96)',
                    border: '1px solid #E5DFD6',
                    padding: '0.4rem 0.65rem',
                    borderRadius: '10px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontSize: '0.76rem',
                    fontWeight: 700,
                    color: '#171717',
                  }}
                >
                  <span>{tile.label}</span>
                  <span style={{ color: '#B85435' }}>{tile.price}</span>
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="trust-strip" style={{ marginTop: '1.35rem' }}>
          <div className="trust-item">
            <div className="trust-icon">
              <Truck size={20} />
            </div>
            <div>
              <h4>Free Shipping {formatLKR(FREE_SHIPPING_THRESHOLD)}+</h4>
              <p>Islandwide courier delivery</p>
            </div>
          </div>
          <div className="trust-item">
            <div className="trust-icon">
              <RotateCcw size={20} />
            </div>
            <div>
              <h4>14-Day Refund Guarantee</h4>
              <p>Hassle-free peace of mind</p>
            </div>
          </div>
          <div className="trust-item">
            <div className="trust-icon">
              <ShieldCheck size={20} />
            </div>
            <div>
              <h4>TRCSL Approved</h4>
              <p>Encrypted Sri Lanka cloud</p>
            </div>
          </div>
          <div className="trust-item">
            <div className="trust-icon">
              <MapPin size={20} />
            </div>
            <div>
              <h4>1st Year Free</h4>
              <p>Web &amp; mobile app access</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
