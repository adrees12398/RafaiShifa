import React, { useState, useEffect } from 'react';
import { Product, ProductVariation } from '../types';
import { Star, ShoppingBag, Eye, Check } from 'lucide-react';
import { getProductImageSrc } from '../lib/productImages';
import { getProductUrl, pushPath } from '../lib/routes';

interface ProductCardProps {
  product: Product;
  onAddToCart: (p: Product, qty?: number, variation?: ProductVariation) => void;
  onQuickView?: (p: Product) => void;
  isInCart?: boolean;
}

const ProductCardComponent: React.FC<ProductCardProps> = ({
  product,
  onAddToCart,
  isInCart = false
}) => {
  const variations = product.variations && product.variations.length > 0 ? product.variations : [];
  const [selectedVariationId, setSelectedVariationId] = useState<string>(
    variations[0]?.id || ''
  );

  useEffect(() => {
    if (variations.length > 0 && !variations.some((v) => v.id === selectedVariationId)) {
      setSelectedVariationId(variations[0].id);
    } else if (variations.length === 0 && selectedVariationId) {
      setSelectedVariationId('');
    }
  }, [variations, selectedVariationId]);

  const activeVariation = variations.find((v) => v.id === selectedVariationId) || variations[0];
  const displayPrice = activeVariation ? activeVariation.price : product.price;
  const displayOriginalPrice = activeVariation
    ? activeVariation.originalPrice
    : product.originalPrice;

  const imageSrc = getProductImageSrc(product.imageUrl);
  const productUrl = getProductUrl(product);

  const handleOpenProduct = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    pushPath(productUrl);
    window.dispatchEvent(new PopStateEvent('popstate'));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="group bg-white rounded-2xl overflow-hidden border border-[#A1A696]/30 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col h-full relative">
      
      {/* Category Badge & Featured Tag */}
      <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5 items-start">
        <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#2F3428]/90 backdrop-blur-md text-[#A1A696] border border-[#A1A696]/30">
          {product.category}
        </span>
        {product.isFeatured && (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#A1A696] text-[#2F3428] uppercase tracking-wider shadow-sm">
            Best Seller
          </span>
        )}
      </div>

      {/* Image Section - Updates URL & Opens Single Product View in Same Tab */}
      <a
        href={productUrl}
        onClick={handleOpenProduct}
        className="relative aspect-4/3 bg-stone-100 overflow-hidden cursor-pointer block"
        aria-label={`View ${product.name}`}
      >
        <img 
          src={imageSrc} 
          alt={product.name}
          className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500 bg-stone-100"
          loading="lazy"
          onError={(e) => {
            // Fallback to default image if loading fails
            e.currentTarget.src = '/products/LiverBoost.jpeg';
          }}
        />
        <div className="absolute inset-0 bg-[#2F3428]/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
          <span className="p-2.5 rounded-full bg-white text-[#2F3428] hover:bg-[#A1A696] font-semibold shadow-lg transition-colors flex items-center gap-1.5 text-xs">
            <Eye className="w-4 h-4" />
            <span>View Product</span>
          </span>
        </div>
      </a>

      {/* Product Content Body */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-3">
        <div>
          {/* Rating & Category badge */}
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-[10px] font-bold text-[#525A43] bg-[#525A43]/10 px-2 py-0.5 rounded-full">
              {product.category}
            </span>
            <div className="flex items-center gap-1 text-[11px] text-amber-600 font-bold">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span>{product.rating}</span>
            </div>
          </div>

          {/* Primary Urdu Name (Big & Readable) - Updates URL & Opens Single Product View in Same Tab */}
          <a
            href={productUrl}
            onClick={handleOpenProduct}
            className="block font-bold text-[#2F3428] text-base sm:text-lg leading-snug font-serif group-hover:text-[#525A43] transition-colors cursor-pointer line-clamp-1"
          >
            {product.urduName || product.name}
          </a>

          {/* English Subtitle */}
          <p className="text-xs text-stone-500 font-medium truncate">
            {product.name}
          </p>

          <p className="text-xs text-stone-600 mt-1 line-clamp-2 leading-relaxed">
            {product.description}
          </p>

          {/* Price Variations Selector (if configured in Admin) */}
          {variations.length > 0 && (
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {variations.map((v) => {
                const isSelected = v.id === activeVariation?.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedVariationId(v.id)}
                    className={`px-2 py-1 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#525A43] text-white border-[#525A43] shadow-2xs'
                        : 'bg-[#F9F9F6] text-[#2F3428] border-stone-200 hover:border-[#A1A696]'
                    }`}
                  >
                    {v.label}
                  </button>
                );
              })}
            </div>
          )}

          {/* Cash on Delivery Badge */}
          <div className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
            <span>🚚 پیسے گھر پہنچنے پر دیں (Cash on Delivery)</span>
          </div>
        </div>

        {/* Pricing & Order Action */}
        <div className="pt-2.5 border-t border-stone-100 flex items-center justify-between gap-2">
          <div>
            <div className="flex items-baseline gap-1">
              <span className="text-base sm:text-lg font-black text-[#525A43]">
                Rs. {displayPrice}
              </span>
              <span className="text-[11px] font-bold text-stone-500 font-serif">
                ({displayPrice} روپے)
              </span>
            </div>
            {displayOriginalPrice && displayOriginalPrice > displayPrice && (
              <span className="text-[10px] text-stone-400 line-through block">
                Rs. {displayOriginalPrice}
              </span>
            )}
          </div>

          <button
            onClick={() => onAddToCart(product, 1, activeVariation)}
            className={`px-3.5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all transform active:scale-95 shadow-sm cursor-pointer ${
              isInCart 
                ? 'bg-emerald-600 text-white' 
                : 'bg-[#525A43] text-white hover:bg-[#3F4633]'
            }`}
          >
            {isInCart ? (
              <>
                <Check className="w-4 h-4 text-white" />
                <span>شامل ہو گیا</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-4 h-4" />
                <span>خریدیں / Order</span>
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
};

// Memoize ProductCard to prevent unnecessary re-renders when product list changes
export const ProductCard = React.memo(ProductCardComponent, (prevProps, nextProps) => {
  // Only re-render if these specific props changed
  return (
    prevProps.product.id === nextProps.product.id &&
    prevProps.product.slug === nextProps.product.slug &&
    prevProps.product.name === nextProps.product.name &&
    prevProps.product.urduName === nextProps.product.urduName &&
    prevProps.product.price === nextProps.product.price &&
    prevProps.product.variations === nextProps.product.variations &&
    prevProps.product.imageUrl === nextProps.product.imageUrl &&
    prevProps.isInCart === nextProps.isInCart
  );
});

ProductCard.displayName = 'ProductCard';
