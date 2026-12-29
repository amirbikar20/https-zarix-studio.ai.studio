import { useEffect, useState } from 'react';
import { Check, Heart, Minus, Plus, ShieldCheck, Star, Truck, X } from 'lucide-react';
import { Product } from '../types/store';
import {
  formatNumberPlain,
  formatToman,
  getDiscountPercent,
  toFaDigits,
} from '../data/initialData';
import { ProductImage } from './ProductImage';

interface ProductModalProps {
  product: Product | null;
  brandName: string;
  isWishlisted: boolean;
  onClose: () => void;
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (product: Product, variantLabel: string, unitPrice: number, quantity: number) => void;
}

export function ProductModal({
  product,
  brandName,
  isWishlisted,
  onClose,
  onToggleWishlist,
  onAddToCart,
}: ProductModalProps) {
  const [selectedVariantIndex, setSelectedVariantIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    setSelectedVariantIndex(0);
    setQuantity(1);
    setAddedFeedback(false);
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [product, onClose]);

  if (!product) return null;

  const variants = product.variants.length > 0 ? product.variants : [{ label: 'استاندارد' }];
  const activeVariant = variants[selectedVariantIndex] ?? variants[0];
  const unitPrice = product.price + (activeVariant.priceDelta ?? 0);
  const comparePrice = product.compareAtPrice
    ? product.compareAtPrice + (activeVariant.priceDelta ?? 0)
    : undefined;
  const discountPct = getDiscountPercent(unitPrice, comparePrice);
  const maxQty = Math.max(1, product.stock);

  const handleAdd = () => {
    onAddToCart(product, activeVariant.label, unitPrice, quantity);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1100);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#e4e5e9] bg-white px-6 py-3.5">
          <div className="flex items-center gap-2 text-xs text-[#5b616e]">
            <span>{product.category}</span>
            <span aria-hidden="true">/</span>
            <span className="font-medium text-[#1f242d]">{product.brand}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن جزئیات کالا"
            className="flex h-9 w-9 items-center justify-center rounded-md text-[#1f242d] hover:bg-[#f2f2f4]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-8 p-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="aspect-[4/3] w-full overflow-hidden rounded-lg border border-[#e4e5e9] bg-[#f5f5f7]">
              <ProductImage
                src={product.image}
                alt={product.name}
                brandName={brandName}
                svgKind={product.svgKind}
              />
            </div>

            <div className="mt-4 flex items-center justify-between text-xs text-[#5b616e]">
              <div className="flex items-center gap-1.5">
                <Star className="h-4 w-4 fill-[#f9bc00] text-[#f9bc00]" />
                <span className="font-semibold tabular-nums text-[#1f242d]">
                  {toFaDigits(product.rating.toFixed(1))}
                </span>
                <span className="tabular-nums">
                  ({toFaDigits(product.reviewCount)} دیدگاه خریداران)
                </span>
              </div>
              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 font-medium transition-colors ${
                  isWishlisted
                    ? 'border-[#0066e5]/35 bg-[#eef5ff] text-[#0066e5]'
                    : 'border-[#e2e6ef] text-[#4c5870] hover:border-[#b8c4da] hover:text-[#071836]'
                }`}
              >
                <Heart className={`h-3.5 w-3.5 ${isWishlisted ? 'fill-current' : ''}`} />
                <span>{isWishlisted ? 'ذخیره شده' : 'علاقه‌مندی'}</span>
              </button>
            </div>
          </div>

          <div className="space-y-6 lg:col-span-7">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
              <div className="space-y-5 md:col-span-7">
                <h2
                  id="pdp-title"
                  className="text-xl font-bold leading-relaxed text-[#1f242d] text-balance"
                >
                  {product.name}
                </h2>

                <p className="text-sm leading-7 text-[#4c525d]">{product.description}</p>

                <div className="space-y-2.5">
                  <span className="block text-xs font-semibold text-[#1f242d]">
                    انتخاب رنگ / مدل: <span className="font-normal text-[#5b616e]">{activeVariant.label}</span>
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {variants.map((variant, idx) => {
                      const selected = idx === selectedVariantIndex;
                      return (
                        <button
                          key={variant.label}
                          type="button"
                          onClick={() => setSelectedVariantIndex(idx)}
                          className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                            selected
                              ? 'border-[#0066e5] bg-[#eef5ff] text-[#0066e5]'
                              : 'border-[#e2e6ef] bg-white text-[#071836] hover:border-[#b8c4da]'
                          }`}
                        >
                          {variant.colorHex && (
                            <span
                              className="h-3.5 w-3.5 rounded-full border border-black/15"
                              style={{ backgroundColor: variant.colorHex }}
                              aria-hidden="true"
                            />
                          )}
                          <span>{variant.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="md:col-span-5">
                <div className="space-y-4 rounded-xl border border-[#e4e5e9] bg-[#f7f7f9] p-4">
                  <div className="space-y-2.5 border-b border-[#e4e5e9] pb-3.5 text-xs text-[#434954]">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="h-4 w-4 shrink-0 text-[#00a049]" />
                      <span>گارانتی اصالت و سلامت فیزیکی کالا</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Truck className="h-4 w-4 shrink-0 text-[#0066e5]" />
                      <span>
                        {product.fastDelivery
                          ? 'موجود در انبار · ارسال سریع امروز'
                          : 'ارسال ۱ تا ۳ روز کاری'}
                      </span>
                    </div>
                    {product.stock > 0 && product.stock <= 6 && (
                      <p className="font-semibold text-[#0066e5] tabular-nums">
                        تنها {toFaDigits(product.stock)} عدد در انبار باقی مانده
                      </p>
                    )}
                  </div>

                  <div className="space-y-1">
                    {comparePrice && comparePrice > unitPrice && (
                      <div className="flex items-center justify-end gap-2">
                        <span className="text-xs tabular-nums text-[#748096] line-through">
                          {formatNumberPlain(comparePrice)}
                        </span>
                        <span className="rounded-sm bg-[#0066e5] px-1.5 py-0.5 text-[11px] font-bold tabular-nums text-white">
                          {toFaDigits(discountPct)}٪
                        </span>
                      </div>
                    )}
                    <div className="flex items-baseline justify-between">
                      <span className="text-xs text-[#5b616e]">قیمت نهایی</span>
                      <span className="text-lg font-bold tabular-nums text-[#1f242d]">
                        {formatToman(unitPrice)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="flex h-11 items-center rounded-lg border border-[#d6d9df] bg-white">
                      <button
                        type="button"
                        aria-label="کاهش تعداد"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        className="flex h-full w-9 items-center justify-center hover:bg-[#f2f2f4]"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-7 text-center text-sm font-semibold tabular-nums">
                        {toFaDigits(quantity)}
                      </span>
                      <button
                        type="button"
                        aria-label="افزایش تعداد"
                        onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                        className="flex h-full w-9 items-center justify-center hover:bg-[#f2f2f4]"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      disabled={product.stock <= 0}
                      onClick={handleAdd}
                      className="flex h-11 flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#0066e5] px-3 text-sm font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#0052cc] disabled:cursor-not-allowed disabled:bg-[#c5c9d2]"
                    >
                      {addedFeedback ? (
                        <>
                          <Check className="h-4 w-4" />
                          <span>اضافه شد</span>
                        </>
                      ) : product.stock > 0 ? (
                        <span>افزودن به سبد</span>
                      ) : (
                        <span>ناموجود</span>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {product.specs.length > 0 && (
              <div className="border-t border-[#e4e5e9] pt-5">
                <h3 className="mb-3 text-sm font-bold text-[#1f242d]">مشخصات فنی</h3>
                <dl className="grid grid-cols-1 gap-x-8 divide-y divide-[#f0f0f2] text-sm sm:grid-cols-2">
                  {product.specs.map((spec) => (
                    <div
                      key={spec.label}
                      className="flex items-baseline justify-between gap-4 py-2.5"
                    >
                      <dt className="text-[#5b616e]">{spec.label}</dt>
                      <dd className="text-left font-medium tabular-nums text-[#1f242d]">
                        {spec.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
