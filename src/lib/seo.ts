import { CategoryFolderInfo, FAQItem, NavTab, Product } from '../types';
import { getCategorySlug, getProductUrl } from './routes';

const SITE_URL = 'https://rafaishifa.com';
const DEFAULT_IMAGE = `${SITE_URL}/favicon.png`;

const DEFAULT_TITLE =
  'RafaiShifa - Authentic Unani & Tib-e-Nabvi Herbal Medicine Store | رافع شفاء دواخانہ';
const DEFAULT_DESCRIPTION =
  'Buy authentic Unani & Tib-e-Nabvi herbal medicines online in Pakistan. Pure Kalonji oil, Majoons, Murabbas & natural remedies by Dr. Hakeem Hafiz Mohsin Ali with COD.';
const DEFAULT_KEYWORDS =
  'Rafaishifa, Rafai Shifa, رافع شفاء, tib e nabvi, unani medicine, herbal medicine lahore, kalonji oil, majun, muraba jat, unani dawakhana lahore, pure herbal remedies pakistan, cash on delivery medicines, hakeem hafiz mohsin ali';

function setMetaTag(selector: string, attrName: 'name' | 'property', attrValue: string, content: string): void {
  if (typeof document === 'undefined') return;
  let el = document.querySelector(selector) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setCanonical(href: string): void {
  if (typeof document === 'undefined') return;
  let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

function setJsonLd(data: Record<string, unknown> | null): void {
  if (typeof document === 'undefined') return;
  const id = 'dynamic-seo-jsonld';
  const existing = document.getElementById(id);
  if (!data) {
    existing?.remove();
    return;
  }
  const script = existing || document.createElement('script');
  script.id = id;
  script.setAttribute('type', 'application/ld+json');
  script.textContent = JSON.stringify(data);
  if (!existing) {
    document.head.appendChild(script);
  }
}

function toAbsoluteImageUrl(imageUrl?: string): string {
  if (!imageUrl || imageUrl.startsWith('data:')) return DEFAULT_IMAGE;
  if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) return imageUrl;
  return `${SITE_URL}${imageUrl.startsWith('/') ? '' : '/'}${imageUrl}`;
}

function cleanSentence(text: string): string {
  return text.trim().replace(/\.+$/, '');
}

function truncateSeoDescription(text: string, maxLen = 160): string {
  const normalized = text.replace(/\s+/g, ' ').trim();
  if (normalized.length <= maxLen) return normalized;
  return normalized.slice(0, maxLen - 1).replace(/\s+\S*$/, '') + '…';
}

export function buildProductSeoDescription(product: Product): string {
  if (product.seoDescription && product.seoDescription.trim()) {
    return product.seoDescription.trim();
  }
  const descBase = cleanSentence(product.description || product.fullDescription || '');
  const urduPart = product.urduName ? ` (${product.urduName})` : '';
  const hasVars = product.variations && product.variations.length > 0;
  const startPrice = hasVars
    ? Math.min(...product.variations!.map((v) => v.price))
    : product.price;
  const unitPart = product.unit ? ` (${product.unit})` : '';
  return `${product.name}${urduPart} — ${descBase}. Price Rs. ${startPrice}${unitPart}. 100% pure Unani & Tib-e-Nabvi herbal remedy from RafaiShifa Dawakhana, Lahore with Cash on Delivery across Pakistan.`;
}

export interface SeoInput {
  activeTab: NavTab;
  activeProductSlug: string | null;
  activeProduct?: Product;
  categoryScreen: string | null;
  categories: CategoryFolderInfo[];
  faqs?: FAQItem[];
}

export function applySeoMetadata({
  activeTab,
  activeProductSlug,
  activeProduct,
  categoryScreen,
  categories,
  faqs = []
}: SeoInput): void {
  if (typeof document === 'undefined') return;

  let title = DEFAULT_TITLE;
  let description = DEFAULT_DESCRIPTION;
  let keywords = DEFAULT_KEYWORDS;
  let canonicalPath = '/';
  let ogType = 'website';
  let ogImage = DEFAULT_IMAGE;
  let jsonLd: Record<string, unknown> | null = null;

  if (activeProductSlug) {
    if (activeProduct) {
      const urduPart = activeProduct.urduName ? ` (${activeProduct.urduName})` : '';
      const fullSeoDesc = buildProductSeoDescription(activeProduct);
      title = `${activeProduct.name}${urduPart} - Rs. ${activeProduct.price} | RafaiShifa`;
      description = truncateSeoDescription(fullSeoDesc);
      keywords = [
        activeProduct.seoKeywords,
        activeProduct.name,
        activeProduct.urduName,
        activeProduct.category,
        ...(activeProduct.ingredients || []),
        'RafaiShifa',
        'Unani medicine Pakistan',
        'Cash on Delivery'
      ]
        .filter(Boolean)
        .join(', ');
      canonicalPath = getProductUrl(activeProduct);
      ogType = 'product';
      ogImage = toAbsoluteImageUrl(activeProduct.imageUrl);

      const hasVariations = activeProduct.variations && activeProduct.variations.length > 0;
      const minPrice = hasVariations
        ? Math.min(...activeProduct.variations!.map((v) => v.price))
        : activeProduct.price;
      const maxPrice = hasVariations
        ? Math.max(...activeProduct.variations!.map((v) => v.price))
        : activeProduct.price;

      jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: activeProduct.name,
        alternateName: activeProduct.urduName || undefined,
        description: activeProduct.fullDescription || activeProduct.description,
        image: ogImage,
        sku: activeProduct.id,
        category: activeProduct.category,
        brand: {
          '@type': 'Brand',
          name: 'RafaiShifa'
        },
        offers: hasVariations && minPrice !== maxPrice
          ? {
              '@type': 'AggregateOffer',
              url: `${SITE_URL}${canonicalPath}`,
              priceCurrency: 'PKR',
              lowPrice: minPrice,
              highPrice: maxPrice,
              offerCount: activeProduct.variations!.length
            }
          : {
              '@type': 'Offer',
              url: `${SITE_URL}${canonicalPath}`,
              priceCurrency: 'PKR',
              price: minPrice,
              availability: activeProduct.inStock
                ? 'https://schema.org/InStock'
                : 'https://schema.org/OutOfStock',
              itemCondition: 'https://schema.org/NewCondition'
            },
        aggregateRating: {
          '@type': 'AggregateRating',
          ratingValue: activeProduct.rating,
          reviewCount: activeProduct.reviewsCount || 1
        }
      };
    } else {
      title = 'Herbal Remedy Details | RafaiShifa';
      description = 'Explore authentic Unani and Tib-e-Nabvi herbal remedies at RafaiShifa with nationwide Cash on Delivery across Pakistan.';
      canonicalPath = `/product/${activeProductSlug}`;
    }
  } else if (categoryScreen) {
    const catInfo = categories.find((c) => c.name.toLowerCase() === categoryScreen.toLowerCase());
    const catName = catInfo?.name || categoryScreen;
    const catUrdu = catInfo?.urduName ? ` (${catInfo.urduName})` : '';
    const catDesc = cleanSentence(
      catInfo?.description || `Authentic Unani herbal remedies and classical preparations in ${catName}`
    );
    const catFocus = catInfo?.focusArea ? ` Focus: ${cleanSentence(catInfo.focusArea)}.` : '';

    title = `${catName}${catUrdu} - Unani Herbal Remedies | RafaiShifa`;
    description = truncateSeoDescription(
      `Shop ${catName}${catUrdu} at RafaiShifa. ${catDesc}.${catFocus} 100% pure herbs with Cash on Delivery in Pakistan.`
    );
    keywords = `${catName}, ${catInfo?.urduName || ''}, ${catInfo?.focusArea || ''}, Unani herbal medicine, RafaiShifa`.replace(/,\s*,/g, ',');
    canonicalPath = `/category/${catInfo ? getCategorySlug(catInfo) : 'all'}`;
    ogImage = toAbsoluteImageUrl(catInfo?.imageUrl);

    jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: `${catName} - RafaiShifa`,
      description,
      url: `${SITE_URL}${canonicalPath}`
    };
  } else if (activeTab === 'blog') {
    title = 'Tib Blog & Natural Remedies - Unani & Tib-e-Nabvi Articles | RafaiShifa';
    description =
      'Read authentic Unani Tib articles on Kalonji, Mizaj temperament, joint pain & Prophetic remedies written by qualified Hakeems at RafaiShifa.';
    keywords = 'Tib-e-Nabvi blog, Unani medicine articles, Kalonji benefits, Mizaj temperament, herbal remedies guide, RafaiShifa';
    canonicalPath = '/blog';
    ogType = 'website';
  } else if (activeTab === 'help') {
    title = 'Help, FAQs & Hakeem Consultation | RafaiShifa Dawakhana';
    description =
      'Find answers on Cash on Delivery, nationwide shipping, herbal medicine dosages, and book a free Hakeem consultation at RafaiShifa Lahore.';
    keywords = 'RafaiShifa FAQs, Cash on Delivery Pakistan, Unani dosage help, Hakeem consultation Lahore';
    canonicalPath = '/help';
    if (faqs.length > 0) {
      jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqs.map((f) => ({
          '@type': 'Question',
          name: f.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: f.answer
          }
        }))
      };
    }
  } else if (activeTab === 'team') {
    title = 'About Dr. Hakeem Hafiz Mohsin Ali & Our Hakeems | RafaiShifa';
    description =
      'Meet Chief Physician Dr. Hakeem Hafiz Mohsin Ali (DHMS, DUMS, Gold Medalist, 25+ years experience, NCT & PHC registered) at RafaiShifa Lahore.';
    keywords = 'Dr. Hakeem Hafiz Mohsin Ali, RafaiShifa Hakeems, Unani physician Lahore, NCT registered Hakeem, PHC registered clinic';
    canonicalPath = '/team';
    ogImage = toAbsoluteImageUrl('/products/hakeem-mohsin-ali.jpg');
  } else if (activeTab === 'admin') {
    title = 'Admin Portal - RafaiShifa Management';
    description = 'Internal store management dashboard for RafaiShifa.';
    canonicalPath = '/admin';
  }

  const fullUrl = `${SITE_URL}${canonicalPath}`;

  document.title = title;
  setMetaTag('meta[name="title"]', 'name', 'title', title);
  setMetaTag('meta[name="description"]', 'name', 'description', description);
  setMetaTag('meta[name="keywords"]', 'name', 'keywords', keywords);
  setCanonical(fullUrl);

  setMetaTag('meta[property="og:type"]', 'property', 'og:type', ogType);
  setMetaTag('meta[property="og:url"]', 'property', 'og:url', fullUrl);
  setMetaTag('meta[property="og:title"]', 'property', 'og:title', title);
  setMetaTag('meta[property="og:description"]', 'property', 'og:description', description);
  setMetaTag('meta[property="og:image"]', 'property', 'og:image', ogImage);

  setMetaTag('meta[name="twitter:url"]', 'name', 'twitter:url', fullUrl);
  setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', title);
  setMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', description);
  setMetaTag('meta[name="twitter:image"]', 'name', 'twitter:image', ogImage);

  setJsonLd(jsonLd);
}
