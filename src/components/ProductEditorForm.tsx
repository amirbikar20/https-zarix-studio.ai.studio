import { FormEvent, useRef, useState } from 'react';
import { Plus, Trash2, Upload } from 'lucide-react';
import {
  CategoryItem,
  Product,
  ProductSpec,
  ProductVariant,
} from '../types/store';
import { CURATED_ASSETS } from '../data/initialData';
import { readAndResizeImage } from '../utils/imageUpload';

interface ProductEditorFormProps {
  initialProduct?: Product | null;
  categories: CategoryItem[];
  defaultBrand: string;
  freeShippingThreshold: number;
  onCancel: () => void;
  onSave: (
    data: Omit<Product, 'id' | 'createdAt' | 'salesCount'>,
    editingId?: string,
  ) => void;
}

export function ProductEditorForm({
  initialProduct,
  categories,
  defaultBrand,
  freeShippingThreshold,
  onCancel,
  onSave,
}: ProductEditorFormProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const [name, setName] = useState(initialProduct?.name ?? '');
  const [brand, setBrand] = useState(initialProduct?.brand ?? defaultBrand);
  const [category, setCategory] = useState(
    initialProduct?.category ?? categories[0]?.label ?? 'قاب و کاور',
  );
  const [price, setPrice] = useState(String(initialProduct?.price ?? 850000));
  const [compareAtPrice, setCompareAtPrice] = useState(
    initialProduct?.compareAtPrice ? String(initialProduct.compareAtPrice) : '',
  );
  const [stock, setStock] = useState(String(initialProduct?.stock ?? 10));
  const [rating, setRating] = useState(String(initialProduct?.rating ?? 4.8));
  const [reviewCount, setReviewCount] = useState(
    String(initialProduct?.reviewCount ?? 12),
  );
  const [description, setDescription] = useState(initialProduct?.description ?? '');
  const [image, setImage] = useState(
    initialProduct?.image ?? (initialProduct?.svgKind ? '' : CURATED_ASSETS[0].path),
  );
  const [isAmazingDeal, setIsAmazingDeal] = useState(Boolean(initialProduct?.isAmazingDeal));
  const [freeShipping, setFreeShipping] = useState(Boolean(initialProduct?.freeShipping));
  const [fastDelivery, setFastDelivery] = useState(initialProduct?.fastDelivery ?? true);

  const [variants, setVariants] = useState<ProductVariant[]>(
    initialProduct?.variants?.length
      ? initialProduct.variants
      : [{ label: 'مشکی مات', colorHex: '#1f242d' }],
  );
  const [specs, setSpecs] = useState<ProductSpec[]>(
    initialProduct?.specs?.length
      ? initialProduct.specs
      : [{ label: 'گارانتی', value: '۱۲ ماه اصالت و سلامت' }],
  );

  const handleImageFile = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    try {
      const dataUrl = await readAndResizeImage(file, { maxWidth: 900, quality: 0.82 });
      setImage(dataUrl);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const numericPrice = Math.max(0, Number(price) || 0);
    if (!name.trim() || numericPrice <= 0) return;

    const numericCompare = Number(compareAtPrice) || 0;
    const cleanedVariants = variants
      .map((v) => ({
        label: v.label.trim(),
        ...(v.colorHex ? { colorHex: v.colorHex } : {}),
        ...(v.priceDelta ? { priceDelta: Number(v.priceDelta) || 0 } : {}),
      }))
      .filter((v) => v.label.length > 0);

    const cleanedSpecs = specs
      .map((s) => ({ label: s.label.trim(), value: s.value.trim() }))
      .filter((s) => s.label && s.value);

    onSave(
      {
        name: name.trim(),
        brand: brand.trim() || defaultBrand,
        category,
        price: numericPrice,
        compareAtPrice: numericCompare > numericPrice ? numericCompare : undefined,
        stock: Math.max(0, Number(stock) || 0),
        rating: Math.min(5, Math.max(1, Number(rating) || 4.8)),
        reviewCount: Math.max(0, Number(reviewCount) || 0),
        isAmazingDeal,
        freeShipping: freeShipping || numericPrice >= freeShippingThreshold,
        fastDelivery,
        description:
          description.trim() ||
          'لوازم جانبی موبایل با ضمانت اصالت و سلامت فیزیکی کالا و ارسال سریع.',
        image: image.trim(),
        svgKind: !image.trim() ? initialProduct?.svgKind : undefined,
        variants: cleanedVariants.length > 0 ? cleanedVariants : [{ label: 'استاندارد' }],
        specs: cleanedSpecs,
      },
      initialProduct?.id,
    );
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-xl border border-[#e2e6ef] bg-[#f7f9fc] p-4"
    >
      <div className="flex items-center justify-between border-b border-[#e2e6ef] pb-3">
        <h3 className="text-sm font-bold text-[#071836]">
          {initialProduct ? 'ویرایش محصول' : 'افزودن محصول جدید'}
        </h3>
        <button
          type="button"
          onClick={onCancel}
          className="text-xs font-medium text-[#4c5870] hover:text-[#071836]"
        >
          انصراف
        </button>
      </div>

      {/* Image Upload & Preview */}
      <div className="space-y-2">
        <label className="block text-xs font-semibold text-[#071836]">تصویر محصول</label>
        <div className="flex items-start gap-3">
          <div className="h-20 w-24 shrink-0 overflow-hidden rounded-lg border border-[#d6d9df] bg-white">
            {image ? (
              <img src={image} alt={name || 'پیش‌نمایش'} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-[10px] text-[#748096]">
                بدون عکس
              </div>
            )}
          </div>
          <div className="flex-1 space-y-2">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--color-accent)]/35 bg-white px-3 text-xs font-semibold text-[var(--color-accent)] hover:bg-[var(--color-accent-soft)]"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>{uploading ? 'در حال بارگذاری...' : 'آپلود عکس از دستگاه'}</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleImageFile(e.target.files?.[0])}
              />
              <select
                aria-label="انتخاب تصویر آماده"
                value={CURATED_ASSETS.some((a) => a.path === image) ? image : ''}
                onChange={(e) => {
                  if (e.target.value) setImage(e.target.value);
                }}
                className="h-9 rounded-lg border border-[#d6d9df] bg-white px-2.5 text-xs"
              >
                <option value="">عکس‌های آماده استودیو</option>
                {CURATED_ASSETS.map((asset) => (
                  <option key={asset.path} value={asset.path}>
                    {asset.label}
                  </option>
                ))}
              </select>
            </div>
            <input
              type="text"
              dir="ltr"
              value={image.startsWith('data:') ? '' : image}
              onChange={(e) => setImage(e.target.value)}
              placeholder={image.startsWith('data:') ? 'تصویر آپلود شده (یا لینک جدید وارد کنید)' : 'یا لینک مستقیم عکس (https://...)'}
              className="h-8 w-full rounded-md border border-[#d6d9df] bg-white px-2.5 text-left text-xs"
            />
          </div>
        </div>
      </div>

      {/* Main Fields */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-medium text-[#4c5870]">نام کامل محصول *</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="مثلاً: قاب شفاف ضدزردی آیفون ۱۶ پرو"
            className="h-9 w-full rounded-md border border-[#d6d9df] bg-white px-3 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-[#4c5870]">برند</label>
          <input
            type="text"
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            className="h-9 w-full rounded-md border border-[#d6d9df] bg-white px-3 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-[#4c5870]">دسته‌بندی</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="h-9 w-full rounded-md border border-[#d6d9df] bg-white px-2.5 text-sm"
          >
            {categories.map((cat) => (
              <option key={cat.id} value={cat.label}>
                {cat.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div>
          <label className="mb-1 block text-xs font-medium text-[#4c5870]">قیمت فروش *</label>
          <input
            type="number"
            dir="ltr"
            required
            min={1000}
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="h-9 w-full rounded-md border border-[#d6d9df] bg-white px-2.5 text-right text-sm tabular-nums"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-[#4c5870]">قیمت قبل تخفیف</label>
          <input
            type="number"
            dir="ltr"
            value={compareAtPrice}
            onChange={(e) => setCompareAtPrice(e.target.value)}
            placeholder="اختیاری"
            className="h-9 w-full rounded-md border border-[#d6d9df] bg-white px-2.5 text-right text-sm tabular-nums"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-[#4c5870]">موجودی</label>
          <input
            type="number"
            dir="ltr"
            min={0}
            value={stock}
            onChange={(e) => setStock(e.target.value)}
            className="h-9 w-full rounded-md border border-[#d6d9df] bg-white px-2.5 text-right text-sm tabular-nums"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-[#4c5870]">امتیاز (۱ تا ۵)</label>
          <input
            type="number"
            dir="ltr"
            min={1}
            max={5}
            step={0.1}
            value={rating}
            onChange={(e) => setRating(e.target.value)}
            className="h-9 w-full rounded-md border border-[#d6d9df] bg-white px-2.5 text-right text-sm tabular-nums"
          />
        </div>
      </div>

      <div>
        <div className="mb-1 flex items-center justify-between">
          <label className="text-xs font-medium text-[#4c5870]">توضیحات محصول</label>
          <div className="flex items-center gap-1.5 text-[11px] text-[#748096]">
            <span>تعداد دیدگاه:</span>
            <input
              type="number"
              dir="ltr"
              min={0}
              value={reviewCount}
              onChange={(e) => setReviewCount(e.target.value)}
              className="h-6 w-14 rounded border border-[#d6d9df] bg-white px-1.5 text-right text-[11px] tabular-nums"
            />
          </div>
        </div>
        <textarea
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="توضیحات کامل، کاربردها و مزیت‌های کالا..."
          className="w-full rounded-md border border-[#d6d9df] bg-white px-3 py-2 text-sm"
        />
      </div>

      {/* Toggles */}
      <div className="flex flex-wrap gap-4 border-y border-[#e2e6ef] py-3 text-xs font-medium text-[#071836]">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={isAmazingDeal}
            onChange={(e) => setIsAmazingDeal(e.target.checked)}
            className="h-4 w-4 accent-[var(--color-accent)]"
          />
          <span>پیشنهاد شگفت‌انگیز</span>
        </label>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={fastDelivery}
            onChange={(e) => setFastDelivery(e.target.checked)}
            className="h-4 w-4 accent-[var(--color-accent)]"
          />
          <span>ارسال سریع</span>
        </label>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={freeShipping}
            onChange={(e) => setFreeShipping(e.target.checked)}
            className="h-4 w-4 accent-[var(--color-accent)]"
          />
          <span>ارسال رایگان</span>
        </label>
      </div>

      {/* Variants */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-[#071836]">رنگ‌ها / مدل‌ها</span>
          <button
            type="button"
            onClick={() => setVariants((prev) => [...prev, { label: '', colorHex: '' }])}
            className="inline-flex items-center gap-1 text-xs font-medium text-[var(--color-accent)] hover:underline"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>افزودن گزینه</span>
          </button>
        </div>
        <div className="space-y-2">
          {variants.map((variant, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <input
                type="text"
                value={variant.label}
                onChange={(e) =>
                  setVariants((prev) =>
                    prev.map((v, i) => (i === idx ? { ...v, label: e.target.value } : v)),
                  )
                }
                placeholder="مثلاً: مشکی مات یا مدل ۱۶ پرو"
                className="h-8 flex-1 rounded-md border border-[#d6d9df] bg-white px-2.5 text-xs"
              />
              <input
                type="color"
                aria-label="رنگ گزینه"
                value={variant.colorHex || '#1f242d'}
                onChange={(e) =>
                  setVariants((prev) =>
                    prev.map((v, i) => (i === idx ? { ...v, colorHex: e.target.value } : v)),
                  )
                }
                className="h-8 w-9 shrink-0 cursor-pointer rounded border border-[#d6d9df] bg-white p-0.5"
              />
              <input
                type="number"
                dir="ltr"
                value={variant.priceDelta ?? ''}
                onChange={(e) =>
                  setVariants((prev) =>
                    prev.map((v, i) =>
                      i === idx
                        ? { ...v, priceDelta: e.target.value ? Number(e.target.value) : undefined }
                        : v,
                    ),
                  )
                }
                placeholder="اختلاف قیمت"
                className="h-8 w-24 rounded-md border border-[#d6d9df] bg-white px-2 text-right text-xs tabular-nums"
              />
              <button
                type="button"
                aria-label="حذف گزینه"
                onClick={() => setVariants((prev) => prev.filter((_, i) => i !== idx))}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[#748096] hover:bg-white hover:text-[#ef394e]"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Technical Specs */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-[#071836]">مشخصات فنی</span>
          <button
            type="button"
            onClick={() => setSpecs((prev) => [...prev, { label: '', value: '' }])}
            className="inline-flex items-center gap-1 text-xs font-medium text-[var(--color-accent)] hover:underline"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>افزودن ویژگی</span>
          </button>
        </div>
        <div className="space-y-2">
          {specs.map((spec, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <input
                type="text"
                value={spec.label}
                onChange={(e) =>
                  setSpecs((prev) =>
                    prev.map((s, i) => (i === idx ? { ...s, label: e.target.value } : s)),
                  )
                }
                placeholder="عنوان (مثلاً: توان شارژ)"
                className="h-8 w-1/3 rounded-md border border-[#d6d9df] bg-white px-2.5 text-xs"
              />
              <input
                type="text"
                value={spec.value}
                onChange={(e) =>
                  setSpecs((prev) =>
                    prev.map((s, i) => (i === idx ? { ...s, value: e.target.value } : s)),
                  )
                }
                placeholder="مقدار (مثلاً: ۶۵ وات)"
                className="h-8 flex-1 rounded-md border border-[#d6d9df] bg-white px-2.5 text-xs"
              />
              <button
                type="button"
                aria-label="حذف مشخصه"
                onClick={() => setSpecs((prev) => prev.filter((_, i) => i !== idx))}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[#748096] hover:bg-white hover:text-[#ef394e]"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-end gap-2 border-t border-[#e2e6ef] pt-3">
        <button
          type="button"
          onClick={onCancel}
          className="h-9 rounded-lg border border-[#d6d9df] bg-white px-4 text-xs font-medium text-[#071836]"
        >
          انصراف
        </button>
        <button
          type="submit"
          className="h-9 rounded-lg bg-[var(--color-accent)] px-5 text-xs font-semibold text-white hover:bg-[var(--color-accent-hover)]"
        >
          {initialProduct ? 'ذخیره تغییرات محصول' : 'ثبت محصول جدید'}
        </button>
      </div>
    </form>
  );
}
