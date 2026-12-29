import React, { useState, useEffect } from 'react';
import { Product, ProductVariation } from '../types';
import { getProductImageSrc } from '../lib/productImages';
import { getFullProductUrl } from '../lib/routes';
import { buildProductSeoDescription } from '../lib/seo';
import { ProductCard } from './ProductCard';
import {
  ArrowLeft,
  ChevronRight,
  Star,
  ShoppingBag,
  CheckCircle2,
  ShieldCheck,
  Leaf,
  Info,
  Plus,
  Minus,
  Share2,
  Check,
  PhoneCall,
  Truck,
  PackageX,
  RefreshCw
} from 'lucide-react';

interface ProductPageViewProps {
  product: Product | undefined;
  allProducts: Product[];
  isLoading: boolean;
  cartProductIds: string[];
  onAddToCart: (p: Product, qty?: number, variation?: ProductVariation) => void;
  onOpenCart: () => void;
  onBackToHome: () => void;
  onSelectCategory: (categoryName: string) => void;
}

export const ProductPageView: React.FC<ProductPageViewProps> = ({
  product,
  allProducts,
  isLoading,
  cartProductIds,
  onAddToCart,
  onOpenCart,
  onBackToHome,
  onSelectCategory
}) => {
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [selectedVariationId, setSelectedVariationId] = useState<string>(
    product?.variations?.[0]?.id || ''
  );

  // Reset local state whenever product changes
  useEffect(() => {
    setQuantity(1);
    setAdded(false);
    setCopiedLink(false);
    setSelectedVariationId(product?.variations?.[0]?.id || '');
  }, [product?.id]);

  if (isLoading && !product) {
    return (
      <div className="py-20 text-center space-y-4">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-[#525A43]/10 text-[#525A43] flex items-center justify-center">
          <RefreshCw className="w-7 h-7 animate-spin" />
        </div>
        <h2 className="text-lg font-bold font-serif text-[#2F3428]">
          Loading Remedy Details...
        </h2>
        <p className="text-xs text-stone-500">
          Fetching product information from RafaiShifa catalog.
        </p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-xl mx-auto my-12 bg-white rounded-3xl p-8 sm:p-10 text-center border border-[#A1A696]/40 shadow-sm space-y-4">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-stone-100 text-stone-500 flex items-center justify-center">
          <PackageX className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-extrabold font-serif text-[#2F3428]">
          Product Not Found
        </h1>
        <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
          The herbal remedy link you opened may have been removed or updated. Browse our full Unani &amp; Tib-e-Nabvi store to find what you need.
        </p>
        <button
          onClick={onBackToHome}
          className="px-6 py-3 rounded-xl bg-[#525A43] hover:bg-[#3F4633] text-white font-bold text-xs sm:text-sm inline-flex items-center gap-2 shadow-md transition-all cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to RafaiShifa Store</span>
        </button>
      </div>
    );
  }

  const variations = product.variations && product.variations.length > 0 ? product.variations : [];
  const activeVariation = variations.find((v) => v.id === selectedVariationId) || variations[0];
  const displayPrice = activeVariation ? activeVariation.price : product.price;
  const displayOriginalPrice = activeVariation
    ? activeVariation.originalPrice
    : product.originalPrice;
  const displayUnit = activeVariation ? activeVariation.label : (product.unit || 'Pack');

  const imageSrc = getProductImageSrc(product.imageUrl);
  const productFullUrl = getFullProductUrl(product);
  const discountPercent =
    displayOriginalPrice && displayOriginalPrice > displayPrice
      ? Math.round(((displayOriginalPrice - displayPrice) / displayOriginalPrice) * 100)
      : 0;

  const relatedProducts = allProducts
    .filter((p) => p.id !== product.id && p.category === product.category)
    .slice(0, 4);

  const variationNote = activeVariation ? `\nSize / Pack: ${activeVariation.label}` : '';
  const whatsappText = encodeURIComponent(
    `Assalam-o-Alaikum RafaiShifa! I want to order:\n*${product.name}* (${product.urduName || ''})${variationNote}\nQuantity: ${quantity}\nPrice: Rs. ${displayPrice * quantity}\nLink: ${productFullUrl}`
  );
  const whatsappOrderUrl = `https://wa.me/923004652599?text=${whatsappText}`;

  const handleAdd = () => {
    onAddToCart(product, quantity, activeVariation);
    setAdded(true);
    setTimeout(() => setAdded(false), 2500);
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(productFullUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  return (
    <div className="space-y-10 pb-16">
      {/* Top Breadcrumb Navigation */}
      <div className="bg-white rounded-2xl p-3.5 sm:p-4 border border-[#A1A696]/30 shadow-2xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-stone-600 font-medium">
          <button
            onClick={onBackToHome}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-[#525A43] text-[#2F3428] hover:text-white font-bold transition-all border border-stone-200 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Store Home</span>
          </button>
          <ChevronRight className="w-4 h-4 text-stone-300" />
          <button
            onClick={() => onSelectCategory(product.category)}
            className="text-[#525A43] hover:underline font-semibold cursor-pointer"
          >
            {product.category}
          </button>
          <ChevronRight className="w-4 h-4 text-stone-300" />
          <span className="font-bold text-[#2F3428] truncate max-w-[200px] sm:max-w-xs">
            {product.name}
          </span>
        </div>

        <button
          onClick={handleCopyLink}
          className="px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-[#2F3428] text-xs font-bold inline-flex items-center gap-1.5 border border-stone-200 transition-colors cursor-pointer"
          title="Copy direct product link"
        >
          {copiedLink ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              <span className="text-emerald-700">Link Copied!</span>
            </>
          ) : (
            <>
              <Share2 className="w-3.5 h-3.5 text-[#525A43]" />
              <span>Copy Product URL</span>
            </>
          )}
        </button>
      </div>

      {/* Main Single Product Card */}
      <section className="bg-white rounded-3xl border border-[#A1A696]/40 shadow-lg overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left: Product Image */}
          <div className="lg:col-span-5 bg-[#F9F9F6] p-6 sm:p-8 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-[#A1A696]/25">
            <div className="relative rounded-2xl overflow-hidden bg-white border border-stone-200 shadow-sm aspect-square flex items-center justify-center">
              <img
                src={imageSrc}
                alt={product.name}
                className="w-full h-full object-contain p-2"
                onError={(e) => {
                  e.currentTarget.src = '/products/LiverBoost.jpeg';
                }}
              />
              {discountPercent > 0 && (
                <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-700 text-white shadow-sm">
                  {discountPercent}% OFF
                </span>
              )}
              {product.isFeatured && (
                <span className="absolute top-3 right-3 px-3 py-1 rounded-full text-[11px] font-bold bg-[#A1A696] text-[#2F3428] uppercase tracking-wider shadow-sm">
                  Best Seller
                </span>
              )}
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#525A43] text-white">
                {product.category}
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-medium bg-[#A1A696]/20 text-[#525A43] flex items-center gap-1 border border-[#A1A696]/30">
                <Leaf className="w-3.5 h-3.5" /> 100% Pure Herbal
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-800 flex items-center gap-1 border border-emerald-200">
                <Truck className="w-3.5 h-3.5" /> Cash on Delivery
              </span>
            </div>
          </div>

          {/* Right: Complete Remedy Information & Purchase Controls */}
          <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              {/* Urdu Name & Rating */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                {product.urduName && (
                  <span className="text-sm sm:text-base font-serif font-bold text-[#525A43] bg-[#A1A696]/15 px-3 py-1 rounded-lg border border-[#A1A696]/30">
                    {product.urduName}
                  </span>
                )}
                <div className="flex items-center gap-1.5 text-sm font-bold text-[#525A43]">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  <span>{product.rating}</span>
                  <span className="text-stone-400 text-xs font-normal">
                    ({product.reviewsCount} reviews)
                  </span>
                </div>
              </div>

              {/* Product Title */}
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#2F3428] font-serif tracking-tight">
                {product.name}
              </h1>

              {/* Pricing */}
              <div className="flex flex-wrap items-baseline gap-3 pt-1">
                <span className="text-2xl sm:text-3xl font-black text-[#525A43]">
                  Rs. {displayPrice}
                </span>
                {displayOriginalPrice && displayOriginalPrice > displayPrice && (
                  <span className="text-sm sm:text-base text-stone-400 line-through">
                    Rs. {displayOriginalPrice}
                  </span>
                )}
                <span className="text-xs sm:text-sm text-stone-500 font-medium">
                  / {displayUnit}
                </span>
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                  {product.inStock ? 'In Stock (دستیاب ہے)' : 'Out of Stock'}
                </span>
              </div>

              {/* Price Variations Selector */}
              {variations.length > 0 && (
                <div className="space-y-2 pt-1">
                  <div className="text-xs font-bold text-[#2F3428] uppercase tracking-wider">
                    Select Pack / Size (پیکنگ منتخب کریں):
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {variations.map((v) => {
                      const isSelected = v.id === activeVariation?.id;
                      return (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => setSelectedVariationId(v.id)}
                          className={`px-3.5 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                            isSelected
                              ? 'bg-[#525A43] text-white border-[#525A43] shadow-md'
                              : 'bg-[#F9F9F6] text-[#2F3428] border-stone-200 hover:border-[#525A43]'
                          }`}
                        >
                          <span>{v.label}</span>
                          <span className={isSelected ? 'text-[#A1A696]' : 'text-[#525A43]'}>
                            Rs. {v.price}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Description */}
              <div className="space-y-2 pt-1">
                {product.description && (
                  <p className="text-xs sm:text-sm text-[#2F3428] font-medium leading-relaxed">
                    {product.description}
                  </p>
                )}
                {product.fullDescription &&
                  product.fullDescription.trim() !== product.description?.trim() && (
                    <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                      {product.fullDescription}
                    </p>
                  )}
              </div>

              {/* Recommended Dosage */}
              <div className="p-4 bg-[#F9F9F6] rounded-2xl border border-[#A1A696]/30 space-y-1">
                <div className="flex items-center gap-2 text-[#525A43] font-bold text-xs sm:text-sm">
                  <Info className="w-4 h-4 text-[#525A43]" />
                  <span>Recommended Dosage (مقدارِ خوراک):</span>
                </div>
                <p className="text-xs sm:text-sm text-[#2F3428] font-medium pl-6">
                  {product.dosage}
                </p>
              </div>

              {/* Key Ingredients */}
              <div>
                <h2 className="text-xs font-bold text-[#2F3428] uppercase tracking-wider mb-2">
                  Key Ingredients (اہم اجزاء):
                </h2>
                <div className="flex flex-wrap gap-2">
                  {product.ingredients.map((ing, idx) => (
                    <span
                      key={idx}
                      className="text-xs px-3 py-1 rounded-lg bg-stone-100 text-[#2F3428] border border-stone-200 font-medium"
                    >
                      {ing}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Order Controls */}
            <div className="space-y-3 pt-4 border-t border-stone-200">
              <div className="flex flex-wrap items-center gap-4">
                <span className="text-xs sm:text-sm font-bold text-[#2F3428]">
                  Quantity (تعداد):
                </span>
                <div className="flex items-center border border-stone-300 rounded-xl overflow-hidden bg-stone-50">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="p-2.5 text-stone-600 hover:bg-stone-200 transition-colors cursor-pointer"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-4 text-sm font-bold text-[#2F3428]">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="p-2.5 text-stone-600 hover:bg-stone-200 transition-colors cursor-pointer"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                <span className="text-xs text-stone-500">
                  Subtotal: <strong className="text-[#525A43]">Rs. {displayPrice * quantity}</strong>
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  onClick={handleAdd}
                  className={`w-full py-3.5 px-5 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer ${
                    added
                      ? 'bg-emerald-600 text-white'
                      : 'bg-[#525A43] text-white hover:bg-[#3F4633]'
                  }`}
                >
                  {added ? (
                    <>
                      <CheckCircle2 className="w-5 h-5" />
                      <span>Added {quantity} to Cart!</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-5 h-5" />
                      <span>Add to Cart — Rs. {displayPrice * quantity}</span>
                    </>
                  )}
                </button>

                <a
                  href={whatsappOrderUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3.5 px-5 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white shadow-md transition-all"
                >
                  <PhoneCall className="w-4 h-4" />
                  <span>Order on WhatsApp</span>
                </a>
              </div>

              {added && (
                <button
                  onClick={onOpenCart}
                  className="w-full py-2.5 rounded-xl bg-[#A1A696]/25 hover:bg-[#A1A696]/40 text-[#2F3428] font-bold text-xs transition-colors cursor-pointer"
                >
                  Open Cart &amp; Proceed to Checkout →
                </button>
              )}

              <div className="flex items-center justify-center gap-2 text-[11px] text-stone-500 pt-1">
                <ShieldCheck className="w-4 h-4 text-[#525A43]" />
                <span>Cash on Delivery (پیسے گھر پہنچنے پر دیں) • Fast Delivery Across Pakistan</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SEO Product Overview & Herbal Description */}
      <section className="bg-white rounded-3xl border border-[#A1A696]/40 shadow-sm p-6 sm:p-8 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-3">
          <h2 className="text-base sm:text-lg font-extrabold font-serif text-[#2F3428] flex items-center gap-2">
            <Leaf className="w-4 h-4 text-[#525A43]" />
            <span>About {product.name} — Herbal &amp; Unani Overview</span>
          </h2>
          {product.urduName && (
            <span className="text-xs font-serif font-bold text-[#525A43]">
              {product.urduName}
            </span>
          )}
        </div>
        <p className="text-xs sm:text-sm text-stone-700 leading-relaxed">
          {buildProductSeoDescription(product)}
        </p>
        <div className="flex flex-wrap gap-2 pt-1 text-[11px] text-stone-600">
          <span className="px-2.5 py-1 rounded-lg bg-[#F9F9F6] border border-stone-200">
            <strong>Category:</strong> {product.category}
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-[#F9F9F6] border border-stone-200">
            <strong>Prepared Under:</strong> Dr. Hakeem Hafiz Mohsin Ali (Lahore)
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-[#F9F9F6] border border-stone-200">
            <strong>Delivery:</strong> Cash on Delivery Nationwide (Pakistan)
          </span>
        </div>
      </section>

      {/* Related Remedies in Same Category */}
      {relatedProducts.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between border-b border-stone-200 pb-3">
            <div>
              <h2 className="text-xl font-bold font-serif text-[#2F3428]">
                Related Remedies in {product.category}
              </h2>
              <p className="text-xs text-stone-500">
                Click any product to view its details and direct URL.
              </p>
            </div>
            <button
              onClick={() => onSelectCategory(product.category)}
              className="text-xs font-bold text-[#525A43] hover:underline cursor-pointer"
            >
              View All →
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard
                key={rel.id}
                product={rel}
                onAddToCart={(p, qty, variation) => onAddToCart(p, qty ?? 1, variation)}
                isInCart={cartProductIds.includes(rel.id)}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
