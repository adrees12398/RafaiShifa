/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { NavTab, Product, CartItem, CategoryFolderInfo } from './types';
import { getStoredProducts, subscribeProducts, getStoredCategories, subscribeCategories } from './lib/firebase';
import {
  parseRoute,
  getTabPath,
  pushPath,
  findProductBySlugOrId,
  findCategoryBySlug,
  getCategorySlug,
  getProductUrl
} from './lib/routes';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { LocationMap } from './components/LocationMap';
import { HomeView } from './components/HomeView';
import { BlogView } from './components/BlogView';
import { HelpView } from './components/HelpView';
import { TeamView } from './components/TeamView';
import { AdminView } from './components/AdminView';
import { CartModal } from './components/CartModal';
import { ProductPageView } from './components/ProductPageView';
import { WhatsAppButton } from './components/WhatsAppButton';

const CART_STORAGE_KEY = 'rafaishifa_cart_v1';

export default function App() {
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('rafaishifa_admin_auth') === 'true';
    } catch {
      return false;
    }
  });

  const [products, setProducts] = useState<Product[]>(() => getStoredProducts());
  const [isProductsSyncing, setIsProductsSyncing] = useState(true);
  const [categories, setCategories] = useState<CategoryFolderInfo[]>(() => getStoredCategories());

  const initialRoute = typeof window !== 'undefined' ? parseRoute() : { kind: 'tab' as const, tab: 'home' as NavTab };

  const [activeTab, setActiveTab] = useState<NavTab>(() =>
    initialRoute.kind === 'tab' ? initialRoute.tab : 'home'
  );
  const [activeProductSlug, setActiveProductSlug] = useState<string | null>(() =>
    initialRoute.kind === 'product' ? initialRoute.slugOrId : null
  );
  const [categoryScreen, setCategoryScreen] = useState<string | null>(() => {
    if (initialRoute.kind !== 'category') return null;
    if (initialRoute.slug.toLowerCase() === 'all') return 'All';
    const match = findCategoryBySlug(getStoredCategories(), initialRoute.slug);
    return match ? match.name : initialRoute.slug;
  });

  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const savedCart = localStorage.getItem(CART_STORAGE_KEY);
      return savedCart ? JSON.parse(savedCart) : [];
    } catch (e) {
      console.error('Cart load error:', e);
      return [];
    }
  });
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Sync catalog & categories from Firestore
  useEffect(() => {
    const syncFallbackTimer = setTimeout(() => setIsProductsSyncing(false), 5000);

    const unsubscribeProducts = subscribeProducts(
      (cloudProducts) => {
        setProducts(cloudProducts);
      },
      () => {
        setIsProductsSyncing(false);
        clearTimeout(syncFallbackTimer);
      }
    );

    const unsubscribeCategories = subscribeCategories((cloudCats) => {
      if (cloudCats && cloudCats.length > 0) setCategories(cloudCats);
    });

    return () => {
      clearTimeout(syncFallbackTimer);
      unsubscribeProducts();
      unsubscribeCategories();
    };
  }, []);

  // Re-resolve category slug if cloud categories arrive after initial render
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const route = parseRoute();
    if (route.kind === 'category') {
      if (route.slug.toLowerCase() === 'all') {
        setCategoryScreen('All');
      } else {
        const match = findCategoryBySlug(categories, route.slug);
        if (match) setCategoryScreen(match.name);
      }
    }
  }, [categories]);

  // Save Cart to localStorage on changes
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch (e) {
      console.error('Cart save error:', e);
    }
  }, [cartItems]);

  // Keep cart in sync across browser tabs
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === CART_STORAGE_KEY) {
        try {
          setCartItems(e.newValue ? JSON.parse(e.newValue) : []);
        } catch {}
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const syncStateFromUrl = useCallback(() => {
    const route = parseRoute();
    if (route.kind === 'product') {
      setActiveProductSlug(route.slugOrId);
      setActiveTab('home');
      setCategoryScreen(null);
      return;
    }
    setActiveProductSlug(null);
    if (route.kind === 'category') {
      setActiveTab('home');
      if (route.slug.toLowerCase() === 'all') {
        setCategoryScreen('All');
      } else {
        const match = findCategoryBySlug(categories, route.slug);
        setCategoryScreen(match ? match.name : route.slug);
      }
      return;
    }
    setActiveTab(route.tab);
    setCategoryScreen(null);
  }, [categories]);

  // Handle browser Back/Forward & URL hash/query triggers
  useEffect(() => {
    window.addEventListener('popstate', syncStateFromUrl);
    window.addEventListener('hashchange', syncStateFromUrl);
    return () => {
      window.removeEventListener('popstate', syncStateFromUrl);
      window.removeEventListener('hashchange', syncStateFromUrl);
    };
  }, [syncStateFromUrl]);

  const navigateToTab = (tab: NavTab) => {
    setActiveProductSlug(null);
    setActiveTab(tab);
    if (tab !== 'home') {
      setCategoryScreen(null);
    }
    pushPath(getTabPath(tab));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCategoryChange = (catName: string | null) => {
    setActiveProductSlug(null);
    setActiveTab('home');
    setCategoryScreen(catName);
    if (!catName) {
      pushPath('/');
      return;
    }
    if (catName === 'All') {
      pushPath('/category/all');
      return;
    }
    const catInfo = categories.find((c) => c.name.toLowerCase() === catName.toLowerCase());
    const slug = catInfo ? getCategorySlug(catInfo) : encodeURIComponent(catName.toLowerCase());
    pushPath(`/category/${slug}`);
  };

  // Shortcut: Ctrl + Shift + A (or Cmd + Shift + A) to toggle admin panel
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'a' || e.key === 'A')) {
        e.preventDefault();
        navigateToTab(activeTab === 'admin' ? 'home' : 'admin');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  const activeSingleProduct = activeProductSlug
    ? findProductBySlugOrId(products, activeProductSlug)
    : undefined;

  // Dynamic SEO Page Title, Meta Description & Canonical URL on Navigation
  useEffect(() => {
    let pageTitle = 'RafaiShifa - Authentic Unani & Tib-e-Nabvi Herbal Medicine Store | رافع شفاء دواخانہ';
    let metaDesc = 'RafaiShifa (رافع شفاء) - Authentic Unani & Islamic Tib-e-Nabvi herbal medicine store in Lahore, Pakistan with Cash on Delivery nationwide.';
    let canonicalPath = '/';

    if (activeProductSlug) {
      if (activeSingleProduct) {
        pageTitle = `${activeSingleProduct.urduName || activeSingleProduct.name} - Rs. ${activeSingleProduct.price} | RafaiShifa`;
        metaDesc = `${activeSingleProduct.name} (${activeSingleProduct.urduName || 'یونانی دوا'}). ${activeSingleProduct.description || ''}. Order online with Cash on Delivery across Pakistan.`;
        canonicalPath = getProductUrl(activeSingleProduct);
      } else {
        pageTitle = 'Product Details | RafaiShifa';
        canonicalPath = `/product/${activeProductSlug}`;
      }
    } else if (categoryScreen) {
      pageTitle = `${categoryScreen} - Authentic Herbal Remedies | RafaiShifa`;
      metaDesc = `Explore authentic Unani herbal remedies and classical preparations in ${categoryScreen} at RafaiShifa with Cash on Delivery across Pakistan.`;
      const catInfo = categories.find((c) => c.name.toLowerCase() === categoryScreen.toLowerCase());
      canonicalPath = `/category/${catInfo ? getCategorySlug(catInfo) : 'all'}`;
    } else if (activeTab === 'blog') {
      pageTitle = 'Tib Blog & Remedies - Prophetic Health & Unani Wisdom | RafaiShifa';
      metaDesc = 'Read authentic Unani Tib articles, Kalonji benefits, Prophetic herbal guides, and holistic health tips by qualified Hakeems.';
      canonicalPath = '/blog';
    } else if (activeTab === 'help') {
      pageTitle = 'Help & FAQs - Orders, Delivery & Consultations | RafaiShifa';
      metaDesc = 'Find answers to common questions about Cash on Delivery, free shipping, Unani dosages, and Hakeem consultation at RafaiShifa.';
      canonicalPath = '/help';
    } else if (activeTab === 'team') {
      pageTitle = 'About Our Chief Physician & Hakeems | Dr. Hakeem Hafiz Mohsin Ali | RafaiShifa';
      metaDesc = 'Meet Chief Physician Dr. Hakeem Hafiz Mohsin Ali (Gold Medalist, 25+ years experience) and the expert herbal team at RafaiShifa.';
      canonicalPath = '/team';
    } else if (activeTab === 'admin') {
      pageTitle = 'Admin Portal - RafaiShifa Management';
      metaDesc = 'Secure admin portal for RafaiShifa store and order management.';
      canonicalPath = '/admin';
    }

    document.title = pageTitle;
    const descTag = document.querySelector('meta[name="description"]');
    if (descTag) {
      descTag.setAttribute('content', metaDesc);
    }
    const canonicalTag = document.querySelector('link[rel="canonical"]');
    if (canonicalTag) {
      canonicalTag.setAttribute('href', `https://rafaishifa.com${canonicalPath}`);
    }
  }, [activeTab, categoryScreen, activeProductSlug, activeSingleProduct, categories]);

  const handleAdminLogout = () => {
    setIsAdminLoggedIn(false);
    setActiveTab('home');
    setActiveProductSlug(null);
    try {
      sessionStorage.removeItem('rafaishifa_admin_auth');
      if (window.location.search.includes('admin') || window.location.hash.includes('admin') || window.location.pathname.startsWith('/admin')) {
        window.history.replaceState(null, '', '/');
      }
    } catch {}
  };

  // Cart Operations
  const handleAddToCart = (product: Product, quantity = 1) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { product, quantity }];
    });
  };

  const handleUpdateQuantity = (productId: string, qty: number) => {
    if (qty <= 0) {
      handleRemoveFromCart(productId);
      return;
    }
    setCartItems((prev) =>
      prev.map((item) =>
        item.product.id === productId ? { ...item, quantity: qty } : item
      )
    );
  };

  const handleRemoveFromCart = (productId: string) => {
    setCartItems((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);
  const cartProductIds = cartItems.map((item) => item.product.id);

  return (
    <div className="min-h-screen bg-[#F9F9F6] text-[#2F3428] font-sans flex flex-col justify-between selection:bg-[#A1A696] selection:text-[#2F3428]">
      
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={navigateToTab}
        cartCount={cartCount}
        onOpenCart={() => setIsCartOpen(true)}
        isAdminLoggedIn={isAdminLoggedIn}
        onOpenAdminModal={() => navigateToTab('admin')}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onResetCategory={() => handleCategoryChange(null)}
      />

      {/* Main View Content Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {activeProductSlug ? (
          <ProductPageView
            product={activeSingleProduct}
            allProducts={products}
            isLoading={isProductsSyncing}
            cartProductIds={cartProductIds}
            onAddToCart={handleAddToCart}
            onOpenCart={() => setIsCartOpen(true)}
            onBackToHome={() => navigateToTab('home')}
            onSelectCategory={(catName) => {
              handleCategoryChange(catName);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : (
          <>
            {activeTab === 'home' && (
              <HomeView
                products={products}
                categories={categories}
                onAddToCart={handleAddToCart}
                cartProductIds={cartProductIds}
                setActiveTab={navigateToTab}
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                activeCategoryScreen={categoryScreen}
                setActiveCategoryScreen={handleCategoryChange}
              />
            )}

            {activeTab === 'blog' && <BlogView />}

            {activeTab === 'help' && <HelpView />}

            {activeTab === 'team' && <TeamView />}

            {activeTab === 'admin' && (
              <AdminView
                isAdminLoggedIn={isAdminLoggedIn}
                setIsAdminLoggedIn={setIsAdminLoggedIn}
                products={products}
                setProducts={setProducts}
                categories={categories}
                setCategories={setCategories}
                onLogout={handleAdminLogout}
              />
            )}
          </>
        )}
      </main>

      {/* Store Location Map */}
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8">
        <LocationMap />
      </div>

      {/* Footer */}
      <Footer setActiveTab={navigateToTab} />

      {/* Cart Drawer / Modal */}
      <CartModal
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveFromCart}
        onClearCart={handleClearCart}
      />

      {/* Floating WhatsApp Action Button */}
      <WhatsAppButton />

    </div>
  );
}
