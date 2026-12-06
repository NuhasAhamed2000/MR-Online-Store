import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAnalytics, isSupported, logEvent, type Analytics } from 'firebase/analytics';
import {
  addDoc,
  collection,
  getFirestore,
  serverTimestamp,
} from 'firebase/firestore';
import type { OrderRecord } from '../types';

export const firebaseConfig = {
  apiKey: 'AIzaSyADcii1U52LITH3lkJTGFaKjjhq2r5A6D4',
  authDomain: 'mr-online-store-c478d.firebaseapp.com',
  projectId: 'mr-online-store-c478d',
  storageBucket: 'mr-online-store-c478d.firebasestorage.app',
  messagingSenderId: '492578148481',
  appId: '1:492578148481:web:f14596169bf704e4cb3d80',
  measurementId: 'G-00F4FEVS2P',
};

export const firebaseApp = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const db = getFirestore(firebaseApp);

let analyticsPromise: Promise<Analytics | null> | null = null;

/**
 * Lazily resolve Firebase Analytics in supported browser contexts without crashing
 * in headless or tracker-blocked environments.
 */
export function getFirebaseAnalytics(): Promise<Analytics | null> {
  if (typeof window === 'undefined') return Promise.resolve(null);
  if (!analyticsPromise) {
    analyticsPromise = isSupported()
      .then((supported) => (supported ? getAnalytics(firebaseApp) : null))
      .catch(() => null);
  }
  return analyticsPromise;
}

/**
 * Log an e-commerce analytics event if Analytics is available.
 */
export async function trackStoreEvent(
  eventName: string,
  params?: Record<string, string | number | boolean>
): Promise<void> {
  try {
    const analytics = await getFirebaseAnalytics();
    if (analytics) {
      logEvent(analytics, eventName, params);
    }
  } catch {
    // Ignore analytics errors if blocked by browser extensions
  }
}

/**
 * Persist a completed order to Firestore's `orders` collection.
 * Returns true if persisted to Firestore, false if Firestore is unavailable or rules block writes.
 */
export async function saveOrderToFirestore(order: OrderRecord): Promise<boolean> {
  try {
    await addDoc(collection(db, 'orders'), {
      orderId: order.id,
      customerName: order.customerName,
      email: order.email,
      address: order.address,
      city: order.city,
      postalCode: order.postalCode,
      shippingMethod: order.shippingMethod,
      paymentMethod: order.paymentMethod,
      items: order.items,
      subtotal: order.subtotal,
      discount: order.discount,
      shippingCost: order.shippingCost,
      total: order.total,
      currency: 'LKR',
      createdAt: serverTimestamp(),
    });
    return true;
  } catch (err) {
    console.warn('Firestore order save skipped or blocked by rules:', err);
    return false;
  }
}

/**
 * Persist a newsletter subscriber email to Firestore's `newsletter_subscribers` collection.
 */
export async function subscribeNewsletterToFirestore(email: string): Promise<boolean> {
  try {
    await addDoc(collection(db, 'newsletter_subscribers'), {
      email,
      subscribedAt: serverTimestamp(),
    });
    return true;
  } catch (err) {
    console.warn('Firestore newsletter save skipped or blocked by rules:', err);
    return false;
  }
}
