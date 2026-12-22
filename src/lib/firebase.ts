import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  getFirestore, 
  collection, 
  addDoc, 
  getDocs, 
  updateDoc, 
  doc, 
  query, 
  orderBy, 
  onSnapshot,
  serverTimestamp,
  setDoc 
} from 'firebase/firestore';
import { Order, ContactMessage, Product, CategoryFolderInfo } from '../types';
import { INITIAL_PRODUCTS, INITIAL_CATEGORIES } from '../data/initialData';

// Standard Firebase config - loaded from environment variables,
// with hardcoded fallback values so Firestore works even in deployed
// environments (e.g. AI Studio/Cloud Run) that do not inject VITE_* vars.
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyDG0YsPiApnWw53FPXR0UulB9AVlidMr2Y',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'rafaishifa-a0591.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'rafaishifa-a0591',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'rafaishifa-a0591.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '288702974324',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:288702974324:web:d51143e594da57f4c64421',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || 'G-QSX0QTYTL6'
};

// Initialize Firebase
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
export const db = getFirestore(app);

// Local persistence storage keys for instant local fallback & seamless sync
const LOCAL_ORDERS_KEY = 'rafaishifa_orders_v1';
const LOCAL_MESSAGES_KEY = 'rafaishifa_messages_v1';
// v3 forces browsers with the old (stale) cached catalog to reload fresh remedies including Muraba items
const LOCAL_PRODUCTS_KEY = 'rafaishifa_products_v3';
const LEGACY_PRODUCTS_KEY = 'rafaishifa_products_v2';
const LOCAL_CATEGORIES_KEY = 'rafaishifa_categories_v1';
const CATEGORIES_CATALOG_DOC = 'categories/catalog';

// Get local stored orders
const getLocalOrders = (): Order[] => {
  try {
    const data = localStorage.getItem(LOCAL_ORDERS_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

const saveLocalOrders = (orders: Order[]) => {
  try {
    localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify(orders));
  } catch (e) {
    console.error('LocalStorage save error:', e);
  }
};
// Timeout helper to prevent infinite hanging on Firestore operations
const withTimeout = <T>(promise: Promise<T>, ms: number): Promise<T> => {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`Operation timed out after ${ms}ms`));
    }, ms);

    promise.then(
      (result) => {
        clearTimeout(timer);
        resolve(result);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      }
    );
  });
};

// Place Order to Firestore & Local state

// Place Order to Firestore & Local state
export async function createOrder(
  orderData: Omit<Order, 'id' | 'orderId' | 'createdAt' | 'status'>
): Promise<Order> {
  const generatedId = 'ORD-' + Math.floor(100000 + Math.random() * 900000);
  const nowIso = new Date().toISOString();

  const newOrder: Order = {
    ...orderData,
    id: generatedId,
    orderId: generatedId,
    status: 'Pending',
    createdAt: nowIso
  };

  // Save locally first for zero-latency response
  const existingLocal = getLocalOrders();
  saveLocalOrders([newOrder, ...existingLocal]);

  // Firestore Write
  try {
    console.log('🔵 Attempting Firestore write...', { projectId: firebaseConfig.projectId, collection: 'orders' });
    const ordersRef = collection(db, 'orders');
    const firestoreData = {
      orderId: generatedId,
      customerName: orderData.customerName,
      phone: orderData.phone,
      address: orderData.address,
      cartItems: orderData.cartItems,
      totalPrice: orderData.totalPrice,
      paymentMethod: orderData.paymentMethod || 'Cash on Delivery',
      notes: orderData.notes || '',
      status: 'Pending',
      createdAt: new Date().toISOString(),
      timestamp: serverTimestamp()
    };

    console.log('🔵 Writing order data:', firestoreData);
    const docRef = await withTimeout(addDoc(ordersRef, firestoreData), 45000);
    console.log('✅ Firestore write successful. Document ID:', docRef.id);
    newOrder.id = docRef.id;
  } catch (err) {
    console.error('❌ Firestore write failed:', err);
    const errorMessage = err instanceof Error ? err.message : 'Unknown error';
    throw new Error(`Firestore Error: ${errorMessage}. Please check Firebase Console rules.`);
  }

  return newOrder;
}

// Subscribe or Fetch Real-time Orders
export function subscribeOrders(onUpdate: (orders: Order[]) => void): () => void {
  let unsubscribe = () => {};

  try {
    const ordersRef = collection(db, 'orders');
    const q = query(ordersRef, orderBy('createdAt', 'desc'));

    unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        console.log('✅ Firestore: Received', snapshot.size, 'orders');
        
        const firestoreOrders: Order[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            orderId: data.orderId || d.id,
            customerName: data.customerName || 'Anonymous',
            phone: data.phone || 'N/A',
            address: data.address || 'N/A',
            cartItems: data.cartItems || [],
            totalPrice: Number(data.totalPrice) || 0,
            status: data.status || 'Pending',
            paymentMethod: data.paymentMethod || 'Cash on Delivery',
            notes: data.notes || '',
            createdAt: data.createdAt || new Date().toISOString()
          };
        });

        // Merge with local orders in case of offline additions
        const local = getLocalOrders();
        const mergedMap = new Map<string, Order>();
        
        // Add local first
        local.forEach((o) => mergedMap.set(o.orderId || o.id, o));
        // Firestore overrides
        firestoreOrders.forEach((o) => mergedMap.set(o.orderId || o.id, o));

        const mergedList = Array.from(mergedMap.values()).sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );

        console.log('📊 Total orders (merged):', mergedList.length);
        onUpdate(mergedList);
      },
      (error) => {
        console.error('❌ Firestore snapshot error:', error);
        console.warn('Reading local fallback...');
        onUpdate(getLocalOrders());
      }
    );
  } catch (e) {
    console.error('❌ Firestore connection error:', e);
    onUpdate(getLocalOrders());
  }

  return unsubscribe;
}

// Quick connection check to surface Firestore status in the admin dashboard.
// Uses the Firestore REST API directly (simple HTTPS GET) so it works even if
// the gRPC-Web transport is slow to establish, and returns clear error messages.
export async function checkFirestoreConnection(): Promise<{ ok: boolean; message: string }> {
  const { projectId, apiKey } = firebaseConfig;
  const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/orders?pageSize=1&key=${apiKey}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 30000);
  try {
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);
    if (res.ok) {
      return { ok: true, message: 'Connected to Firestore' };
    }
    const body = await res.text();
    return { ok: false, message: `HTTP ${res.status}: ${body.slice(0, 300)}` };
  } catch (err) {
    clearTimeout(timer);
    const msg = err instanceof Error ? err.message : String(err);
    return { ok: false, message: msg };
  }
}

// Update Order Status in Firestore & Local storage
export async function updateOrderStatusInDb(
  orderDocIdOrOrderId: string,
  newStatus: 'Pending' | 'Delivered' | 'Cancelled' | 'Processing'
): Promise<void> {
  // Update local storage
  const localOrders = getLocalOrders();
  const updatedLocal = localOrders.map((ord) => {
    if (ord.id === orderDocIdOrOrderId || ord.orderId === orderDocIdOrOrderId) {
      return { ...ord, status: newStatus };
    }
    return ord;
  });
  saveLocalOrders(updatedLocal);

  // Update Firestore
  try {
    const orderRef = doc(db, 'orders', orderDocIdOrOrderId);
    await withTimeout(updateDoc(orderRef, { status: newStatus }), 30000);
  } catch (e) {
    console.warn('Firestore update failed, saved to local cache:', e);
  }
}

// Send Contact Message
export async function sendContactMessage(
  msg: Omit<ContactMessage, 'id' | 'createdAt' | 'status'>
): Promise<void> {
  const newMsg: ContactMessage = {
    ...msg,
    id: 'MSG-' + Date.now(),
    createdAt: new Date().toISOString(),
    status: 'Unread'
  };

  // Local storage backup
  try {
    const existing = JSON.parse(localStorage.getItem(LOCAL_MESSAGES_KEY) || '[]');
    localStorage.setItem(LOCAL_MESSAGES_KEY, JSON.stringify([newMsg, ...existing]));
  } catch {}

  // Firestore
  try {
    const messagesRef = collection(db, 'messages');
    await withTimeout(addDoc(messagesRef, {
      ...msg,
      createdAt: new Date().toISOString(),
      status: 'Unread',
      timestamp: serverTimestamp()
    }), 30000);
  } catch (e) {
    console.warn('Firestore message save note:', e);
  }
}

// Fetch Messages
export async function fetchContactMessages(): Promise<ContactMessage[]> {
  try {
    const messagesRef = collection(db, 'messages');
    const snapshot = await getDocs(messagesRef);
    if (!snapshot.empty) {
      return snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<ContactMessage, 'id'>)
      }));
    }
  } catch {}

  try {
    return JSON.parse(localStorage.getItem(LOCAL_MESSAGES_KEY) || '[]');
  } catch {
    return [];
  }
}

// Product images that are known to exist (bundled under /products/).
const KNOWN_PRODUCT_IMAGES = new Set(
  INITIAL_PRODUCTS.map((p) => p.imageUrl).filter((u) => u.startsWith('/products/'))
);

// A local /products/ path that is NOT a known bundled file is a stale/broken
// reference left over from an older version of the app (e.g. `.jpg` vs `.jpeg`).
const isStaleImageUrl = (url: string): boolean =>
  url.startsWith('/products/') && !KNOWN_PRODUCT_IMAGES.has(url);

// Repair stale image URLs on any product list (local cache or cloud catalog)
// by swapping in the bundled image URL for known products.
const repairProductImages = (list: Product[]): Product[] =>
  list.map((p) => {
    if (isStaleImageUrl(p.imageUrl)) {
      const seed = INITIAL_PRODUCTS.find((s) => s.id === p.id);
      if (seed && !isStaleImageUrl(seed.imageUrl)) {
        return { ...p, imageUrl: seed.imageUrl };
      }
    }
    return p;
  });

// Products Catalog Management
export function getStoredProducts(): Product[] {
  try {
    const cached =
      localStorage.getItem(LOCAL_PRODUCTS_KEY) ||
      localStorage.getItem(LEGACY_PRODUCTS_KEY);
    if (cached) {
      const parsed = repairProductImages(JSON.parse(cached) as Product[]);
      // Ensure any newly added initial products (such as Muraba remedies) are always included
      const existingIds = new Set(parsed.map((p) => p.id));
      const missingInitial = INITIAL_PRODUCTS.filter((p) => !existingIds.has(p.id));
      if (missingInitial.length > 0) {
        const merged = [...parsed, ...missingInitial];
        localStorage.setItem(LOCAL_PRODUCTS_KEY, JSON.stringify(merged));
        return merged;
      }
      return parsed;
    }
  } catch {}
  return INITIAL_PRODUCTS;
}

// Timestamp of the last LOCAL admin save. Cloud snapshots arriving shortly
// after a local save are stale (write still in flight) and must not revert
// the UI to old values.
let lastLocalSaveAt = 0;
// When a cloud sync FAILS, local data is the newest truth. Ignore incoming
// cloud snapshots (they hold older data) until the next successful sync.
let localOverrideUntilSync = false;

export function saveStoredProducts(products: Product[]): void {
  lastLocalSaveAt = Date.now();
  try {
    localStorage.setItem(LOCAL_PRODUCTS_KEY, JSON.stringify(products));
  } catch (e) {
    console.error('Failed to save products locally:', e);
  }
  syncProductsToDb(products);
}

// Write ONLY to localStorage. Used when data arrives FROM Firestore so the
// snapshot handler never triggers another Firestore write (prevents loops).
export function cacheProductsLocally(products: Product[]): void {
  try {
    localStorage.setItem(LOCAL_PRODUCTS_KEY, JSON.stringify(products));
  } catch (e) {
    console.error('Failed to cache products locally:', e);
  }
}

// Cloud catalog doc for products (single document holds the full catalog).
const PRODUCTS_CATALOG_DOC = 'products/catalog';

// Push the whole catalog to Firestore so every browser/device stays in sync.
// Uses debouncing to prevent rapid consecutive writes.
let syncTimeout: NodeJS.Timeout | null = null;
// JSON of the last successfully written catalog (echo-write guard)
let lastSyncedProductsJson = '';

// Retry helper function
async function retryOperation<T>(
  operation: () => Promise<T>,
  maxRetries: number = 3,
  delayMs: number = 1000
): Promise<T> {
  let lastError: Error | null = null;
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      console.log(`🔄 Attempt ${attempt}/${maxRetries}...`);
      return await operation();
    } catch (e) {
      lastError = e instanceof Error ? e : new Error(String(e));
      console.warn(`⚠️ Attempt ${attempt} failed:`, lastError.message);
      
      if (attempt < maxRetries) {
        console.log(`⏳ Waiting ${delayMs}ms before retry...`);
        await new Promise(resolve => setTimeout(resolve, delayMs));
      }
    }
  }
  
  throw lastError || new Error('All retry attempts failed');
}

export async function syncProductsToDb(products: Product[]): Promise<void> {
  // Skip if this exact catalog was just written (prevents echo write loops)
  const outgoingJson = JSON.stringify(products);
  if (outgoingJson === lastSyncedProductsJson) {
    console.log('⏭️ Skipping sync - catalog unchanged since last write');
    return;
  }

  // Cancel any pending sync
  if (syncTimeout) {
    clearTimeout(syncTimeout);
  }
  
  // Debounce: wait 500ms before actually syncing
  return new Promise((resolve, reject) => {
    syncTimeout = setTimeout(async () => {
      try {
        console.log('🔵 Starting Firestore sync...', {
          productsCount: products.length,
          projectId: firebaseConfig.projectId,
          collection: PRODUCTS_CATALOG_DOC
        });
        
        // Retry up to 3 times with 60 second timeout per attempt
        await retryOperation(async () => {
          return await withTimeout(
            setDoc(doc(db, PRODUCTS_CATALOG_DOC), {
              items: products,
              updatedAt: serverTimestamp()
            }),
            60000
          );
        }, 3, 2000);

        lastSyncedProductsJson = outgoingJson;
        localOverrideUntilSync = false;
        console.log('✅ Products catalog synced to Firestore:', products.length);
        resolve();
      } catch (e) {
        console.error('❌ Products sync to Firestore FAILED after retries:', e);
        const errorMsg = e instanceof Error ? e.message : String(e);
        console.error('Sync error details:', errorMsg);
        // Keep the local (newer) data authoritative - do not let older cloud
        // snapshots overwrite the admin's changes.
        localOverrideUntilSync = true;
        reject(e);
      }
    }, 500);
  });
}

// Real-time listener for the cloud products catalog. Falls back to local cache.
export function subscribeProducts(
  onUpdate: (products: Product[]) => void,
  onInitialSync?: () => void
): () => void {
  let unsubscribe = () => {};
  let lastUpdateTimestamp = 0;
  let initialNotified = false;
  const markInitialDone = () => {
    if (!initialNotified) {
      initialNotified = true;
      onInitialSync?.();
    }
  };
  
  try {
    const catalogRef = doc(db, PRODUCTS_CATALOG_DOC);
    unsubscribe = onSnapshot(
      catalogRef,
      (snapshot) => {
        markInitialDone();
        // A local save is in flight (or recently failed): cloud data is older
        // than what the admin just saved - do not revert the UI to it.
        if (localOverrideUntilSync) {
          console.log('⏭️ Skipping cloud snapshot - local changes pending sync');
          return;
        }
        if (Date.now() - lastLocalSaveAt < 3000) {
          console.log('⏭️ Skipping cloud snapshot - local save just happened');
          return;
        }
        const data = snapshot.exists() ? snapshot.data() : null;
        const items = Array.isArray(data?.items) ? (data.items as Product[]) : null;
        const updateTime = data?.updatedAt?.toMillis?.() || 0;
        
        // Prevent duplicate updates from the same Firestore write
        if (updateTime && updateTime === lastUpdateTimestamp) {
          console.log('⚠️ Skipping duplicate Firestore snapshot (same timestamp)');
          return;
        }
        lastUpdateTimestamp = updateTime;
        
        if (items) {
          // Guarantee that all INITIAL_PRODUCTS (like new Muraba items) are always preserved
          const existingIds = new Set(items.map((p) => p.id));
          const missingInitial = INITIAL_PRODUCTS.filter((p) => !existingIds.has(p.id));
          const combinedItems = missingInitial.length > 0 ? [...items, ...missingInitial] : items;
          const repaired = repairProductImages(combinedItems);
          
          if (missingInitial.length > 0) {
            // Sync new initial items into Firestore catalog so all devices get them
            syncProductsToDb(repaired).catch((err) => console.warn('Auto-sync of new items to cloud:', err));
          }

          // Only update if products actually changed
          const currentLocal = getStoredProducts();
          const isDifferent = JSON.stringify(repaired) !== JSON.stringify(currentLocal);
          
          if (isDifferent) {
            // IMPORTANT: cache locally only - NEVER call saveStoredProducts here
            // (it would write back to Firestore and cause an echo write loop)
            cacheProductsLocally(repaired);
            onUpdate(repaired);
            console.log('✅ Products updated from Firestore with initial remedies:', repaired.length);
          } else {
            console.log('⚠️ Products unchanged, skipping state update');
          }
        } else {
          // Catalog not in cloud yet: seed it from the current local list so
          // every browser/device converges to the same catalog.
          seedCatalogFromLocal();
        }
      },
      (error) => {
        console.error('❌ Products Firestore snapshot error:', error);
        markInitialDone();
        onUpdate(getStoredProducts());
      }
    );
  } catch (e) {
    console.error('❌ Products Firestore connection error:', e);
    markInitialDone();
    onUpdate(getStoredProducts());
  }
  return unsubscribe;
}

// Push the best current local catalog into the cloud (used when the cloud
// catalog does not exist yet). Local OVERRIDES bundled defaults.
function seedCatalogFromLocal(): void {
  const local = getStoredProducts();
  if (local.length > 0) {
    syncProductsToDb(local);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// CATEGORY MANAGEMENT  (mirrors the products catalog pattern)
// ─────────────────────────────────────────────────────────────────────────────

/** Read categories from localStorage (instant, offline-safe, defaults to INITIAL_CATEGORIES). */
export function getStoredCategories(): CategoryFolderInfo[] {
  try {
    const raw = localStorage.getItem(LOCAL_CATEGORIES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as CategoryFolderInfo[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
    return INITIAL_CATEGORIES;
  } catch {
    return INITIAL_CATEGORIES;
  }
}

/** Write categories to localStorage only (no Firestore write). */
function cacheCategoriesLocally(cats: CategoryFolderInfo[]): void {
  try {
    localStorage.setItem(LOCAL_CATEGORIES_KEY, JSON.stringify(cats));
  } catch (e) {
    console.error('Categories local cache error:', e);
  }
}

let lastCategoriesSaveAt = 0;

/** Persist categories to localStorage AND Firestore (admin operations). */
export async function saveCategoriesToDb(cats: CategoryFolderInfo[]): Promise<void> {
  lastCategoriesSaveAt = Date.now();
  cacheCategoriesLocally(cats);
  try {
    const ref = doc(db, CATEGORIES_CATALOG_DOC);
    await withTimeout(
      setDoc(ref, { items: cats, updatedAt: serverTimestamp() }),
      10000
    );
    console.log('✅ Categories saved to Firestore:', cats.length);
  } catch (e) {
    console.error('❌ Categories Firestore save failed:', e);
    // Local cache already saved — don't rethrow so UI isn't blocked
  }
}

/** Real-time listener for the categories catalog. Falls back to local cache / INITIAL_CATEGORIES. */
export function subscribeCategories(
  onUpdate: (cats: CategoryFolderInfo[]) => void
): () => void {
  let unsubscribe = () => {};
  try {
    const ref = doc(db, CATEGORIES_CATALOG_DOC);
    unsubscribe = onSnapshot(
      ref,
      (snapshot) => {
        // Skip snapshot if local save just occurred to prevent race condition overwrite
        if (Date.now() - lastCategoriesSaveAt < 4000) {
          console.log('⏭️ Skipping categories cloud snapshot - local save just happened');
          return;
        }

        const data = snapshot.exists() ? snapshot.data() : null;
        const items = Array.isArray(data?.items)
          ? (data.items as CategoryFolderInfo[])
          : null;
        if (items && items.length > 0) {
          cacheCategoriesLocally(items);
          onUpdate(items);
          console.log('✅ Categories updated from Firestore:', items.length);
        } else {
          // If no categories in cloud yet, seed from default/local
          const current = getStoredCategories();
          if (current.length > 0) {
            saveCategoriesToDb(current);
          }
        }
      },
      (error) => {
        console.error('❌ Categories Firestore snapshot error:', error);
        onUpdate(getStoredCategories());
      }
    );
  } catch (e) {
    console.error('❌ Categories Firestore connection error:', e);
    onUpdate(getStoredCategories());
  }
  return unsubscribe;
}
