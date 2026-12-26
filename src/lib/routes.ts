import { CategoryFolderInfo, NavTab, Product } from '../types';

/**
 * Convert arbitrary product or category text into a clean URL-safe slug.
 */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/['’"]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Return the canonical slug for a product (stored slug -> name slug -> id).
 */
export function getProductSlug(product: Pick<Product, 'id' | 'name' | 'slug'>): string {
  if (product.slug && product.slug.trim()) {
    return slugify(product.slug) || product.id;
  }
  const fromName = slugify(product.name);
  return fromName || product.id;
}

/**
 * Return the relative single-product URL path (e.g. /product/liverbost-syrup).
 */
export function getProductUrl(product: Pick<Product, 'id' | 'name' | 'slug'>): string {
  return `/product/${encodeURIComponent(getProductSlug(product))}`;
}

/**
 * Return the full shareable URL for a product using the current origin when available.
 */
export function getFullProductUrl(product: Pick<Product, 'id' | 'name' | 'slug'>): string {
  const path = getProductUrl(product);
  if (typeof window !== 'undefined' && window.location?.origin) {
    return `${window.location.origin}${path}`;
  }
  return `https://rafaishifa.com${path}`;
}

/**
 * Match a product from a URL slug or ID parameter.
 */
export function findProductBySlugOrId(products: Product[], slugOrId: string): Product | undefined {
  let decoded = slugOrId;
  try {
    decoded = decodeURIComponent(slugOrId);
  } catch {
    // Keep original if malformed URI component
  }
  const normalized = decoded.trim().toLowerCase();
  if (!normalized) return undefined;

  return (
    products.find((p) => p.id.toLowerCase() === normalized) ||
    products.find((p) => p.slug && p.slug.trim().toLowerCase() === normalized) ||
    products.find((p) => getProductSlug(p).toLowerCase() === normalized)
  );
}

/**
 * Return the canonical slug for a category.
 */
export function getCategorySlug(category: Pick<CategoryFolderInfo, 'id' | 'name'>): string {
  return slugify(category.name) || slugify(category.id) || category.id;
}

/**
 * Find a category matching a URL slug or name.
 */
export function findCategoryBySlug(
  categories: CategoryFolderInfo[],
  slugOrName: string
): CategoryFolderInfo | undefined {
  let decoded = slugOrName;
  try {
    decoded = decodeURIComponent(slugOrName);
  } catch {
    // Keep original
  }
  const normalized = decoded.trim().toLowerCase();
  if (!normalized) return undefined;

  return (
    categories.find((c) => getCategorySlug(c).toLowerCase() === normalized) ||
    categories.find((c) => c.id.toLowerCase() === normalized) ||
    categories.find((c) => c.name.toLowerCase() === normalized)
  );
}

export type AppRoute =
  | { kind: 'tab'; tab: NavTab }
  | { kind: 'category'; slug: string }
  | { kind: 'product'; slugOrId: string };

/**
 * Parse the current browser URL into a structured application route.
 */
export function parseRoute(loc: Location = window.location): AppRoute {
  const pathname = loc.pathname || '/';
  const search = loc.search.toLowerCase();
  const hash = loc.hash.toLowerCase();
  const lowerPath = pathname.toLowerCase();

  // Single product route: /product/<slug-or-id>
  const productMatch = pathname.match(/^\/product\/([^/?#]+)\/?$/i);
  if (productMatch?.[1]) {
    return { kind: 'product', slugOrId: productMatch[1] };
  }

  // Category route: /category/<slug>
  const categoryMatch = pathname.match(/^\/category\/([^/?#]+)\/?$/i);
  if (categoryMatch?.[1]) {
    return { kind: 'category', slug: categoryMatch[1] };
  }

  // Admin shortcuts (?admin, #admin, /admin)
  if (search.includes('admin') || hash.includes('admin') || lowerPath.startsWith('/admin')) {
    return { kind: 'tab', tab: 'admin' };
  }

  // Clean tab paths & legacy ?tab= query params
  const params = new URLSearchParams(loc.search);
  const tabParam = params.get('tab')?.toLowerCase();
  const trimmedPath = lowerPath.replace(/\/+$/, '') || '/';

  if (trimmedPath === '/blog' || tabParam === 'blog') return { kind: 'tab', tab: 'blog' };
  if (trimmedPath === '/help' || tabParam === 'help') return { kind: 'tab', tab: 'help' };
  if (trimmedPath === '/team' || tabParam === 'team') return { kind: 'tab', tab: 'team' };

  return { kind: 'tab', tab: 'home' };
}

/**
 * Return the clean pathname for a top-level tab.
 */
export function getTabPath(tab: NavTab): string {
  switch (tab) {
    case 'home':
      return '/';
    case 'blog':
      return '/blog';
    case 'help':
      return '/help';
    case 'team':
      return '/team';
    case 'admin':
      return '/admin';
  }
}

/**
 * Push a new path onto browser history without reloading the page.
 */
export function pushPath(path: string): void {
  if (typeof window === 'undefined') return;
  if (window.location.pathname + window.location.search !== path) {
    window.history.pushState(null, '', path);
  }
}
