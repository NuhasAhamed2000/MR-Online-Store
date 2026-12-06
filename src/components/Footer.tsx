import { useState } from 'react';
import { CATEGORIES, FREE_SHIPPING_THRESHOLD } from '../data/products';
import { subscribeNewsletterToFirestore, trackStoreEvent } from '../lib/firebase';
import { Category } from '../types';
import { formatLKR } from '../utils/currency';

interface FooterProps {
  onSelectCategory: (cat: Category) => void;
  onNotify: (msg: string) => void;
}

export function Footer({ onSelectCategory, onNotify }: FooterProps) {
  const [email, setEmail] = useState('');

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = email.trim();
    if (!cleaned || !cleaned.includes('@')) {
      onNotify('Please enter a valid email address.');
      return;
    }
    setEmail('');
    await subscribeNewsletterToFirestore(cleaned);
    void trackStoreEvent('generate_lead', { method: 'newsletter' });
    onNotify('Subscribed! Use code WELCOME15 for 15% off.');
  };

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="brand-mark" style={{ marginBottom: '0.85rem' }}>
              <span className="brand-monogram">MR</span>
              <span>MR Online Store</span>
            </div>
            <p style={{ margin: 0, color: 'var(--ink-secondary)', fontSize: '0.9rem', maxWidth: '34ch' }}>
              Authorized Fleeticc GPS vehicle tracking &amp; fleet management hardware in Sri
              Lanka—live maps, geofences, fuel monitoring, and islandwide setup.
            </p>
          </div>

          <div>
            <h4 className="footer-heading">Shop</h4>
            <ul className="footer-links">
              {CATEGORIES.map((cat) => (
                <li key={cat}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectCategory(cat);
                      document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                  >
                    {cat}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="footer-heading">Customer Care</h4>
            <ul className="footer-links">
              <li>Free express shipping {formatLKR(FREE_SHIPPING_THRESHOLD)}+</li>
              <li>14-day refund guarantee</li>
              <li>TRCSL-approved hardware</li>
              <li>1st year subscription free</li>
            </ul>
          </div>

          <div>
            <h4 className="footer-heading">Newsletter</h4>
            <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>
              Join for limited batch drops and get 15% off your first order.
            </p>
            <form className="newsletter-form" onSubmit={handleSubscribe}>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                aria-label="Newsletter email"
              />
              <button type="submit" className="btn btn-primary" style={{ padding: '0.65rem 1.1rem' }}>
                Join
              </button>
            </form>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 MR Online Store. All rights reserved.</span>
          <span>Promo codes: MR10 (10% off) • WELCOME15 (15% off)</span>
        </div>
      </div>
    </footer>
  );
}
