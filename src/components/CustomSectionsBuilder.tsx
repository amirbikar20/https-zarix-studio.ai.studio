import { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Image as ImageIcon,
  LayoutGrid,
  Plus,
  RotateCcw,
  Trash2,
  Type,
  Upload,
} from 'lucide-react';
import {
  AdminTabId,
  CustomSection,
  CustomSectionCard,
  CustomSectionLayout,
  CustomSectionTheme,
  SectionKey,
  StoreSettings,
} from '../types/store';
import {
  CURATED_ASSETS,
  DEFAULT_SECTION_ORDER,
  HERO_IMAGE_PATH,
  SECTION_LABELS,
  toFaDigits,
} from '../data/initialData';
import { readAndResizeImage } from '../utils/imageUpload';

interface CustomSectionsBuilderProps {
  settings: StoreSettings;
  onChangeSettings: (next: StoreSettings) => void;
  onJumpToTab?: (tab: AdminTabId) => void;
}

const LAYOUT_OPTIONS: {
  id: CustomSectionLayout;
  label: string;
  desc: string;
  icon: typeof ImageIcon;
}[] = [
  { id: 'banner', label: 'بنر تبلیغاتی', desc: 'عکس تمام‌عرض با متن و دکمه', icon: ImageIcon },
  { id: 'image-text', label: 'عکس و متن', desc: 'دوتایی؛ تصویر کنار توضیحات', icon: LayoutGrid },
  { id: 'cards', label: 'کارت‌های تصویری', desc: 'شبکه ۲ تا ۶ کارت با عکس و متن', icon: LayoutGrid },
  { id: 'text', label: 'متن و معرفی', desc: 'بلوک متنی تمیز برای درباره ما یا خبر', icon: Type },
];

const THEME_OPTIONS: { id: CustomSectionTheme; label: string }[] = [
  { id: 'white', label: 'سفید' },
  { id: 'soft', label: 'آبی ملایم' },
  { id: 'dark', label: 'سرمه‌ای تیره' },
  { id: 'accent', label: 'رنگ برند' },
];

const BUILTIN_TO_TAB: Record<SectionKey, AdminTabId> = {
  hero: 'hero',
  categories: 'categories',
  deals: 'deals',
  catalog: 'products',
  trust: 'trust',
};

const MAX_CUSTOM_SECTIONS = 12;

export function CustomSectionsBuilder({
  settings,
  onChangeSettings,
  onJumpToTab,
}: CustomSectionsBuilderProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showPicker, setShowPicker] = useState(false);
  const sectionFileInputRef = useRef<HTMLInputElement>(null);
  const cardFileInputRef = useRef<HTMLInputElement>(null);
  const uploadTargetRef = useRef<{ sectionId: string; cardId?: string } | null>(null);

  const customSections = settings.customSections ?? [];

  const updateSettings = (patch: Partial<StoreSettings>) => {
    onChangeSettings({ ...settings, ...patch });
  };

  const isBuiltinKey = (key: string): key is SectionKey =>
    (DEFAULT_SECTION_ORDER as string[]).includes(key);

  const isBuiltinVisible = (section: SectionKey): boolean => {
    switch (section) {
      case 'hero':
        return settings.showHero;
      case 'categories':
        return settings.showCategories;
      case 'deals':
        return settings.showDeals;
      case 'catalog':
        return settings.showCatalog;
      case 'trust':
        return settings.showTrust;
    }
  };

  const toggleBuiltinVisibility = (section: SectionKey) => {
    switch (section) {
      case 'hero':
        updateSettings({ showHero: !settings.showHero });
        break;
      case 'categories':
        updateSettings({ showCategories: !settings.showCategories });
        break;
      case 'deals':
        updateSettings({ showDeals: !settings.showDeals });
        break;
      case 'catalog':
        updateSettings({ showCatalog: !settings.showCatalog });
        break;
      case 'trust':
        updateSettings({ showTrust: !settings.showTrust });
        break;
    }
  };

  const moveSection = (index: number, direction: -1 | 1) => {
    const next = [...settings.sectionOrder];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    updateSettings({ sectionOrder: next });
  };

  const handleRemoveFromOrder = (key: string) => {
    const nextOrder = settings.sectionOrder.filter((k) => k !== key);
    if (key.startsWith('custom:')) {
      const id = key.slice('custom:'.length);
      const nextCustom = customSections.filter((s) => s.id !== id);
      if (expandedId === id) setExpandedId(null);
      updateSettings({ sectionOrder: nextOrder, customSections: nextCustom });
    } else {
      updateSettings({ sectionOrder: nextOrder });
    }
  };

  const handleRestoreBuiltin = (key: SectionKey) => {
    if (settings.sectionOrder.includes(key)) return;
    updateSettings({ sectionOrder: [...settings.sectionOrder, key] });
  };

  const handleAddCustomSection = (layout: CustomSectionLayout) => {
    if (customSections.length >= MAX_CUSTOM_SECTIONS) return;
    const id = `sec-${Date.now()}`;
    const newSection: CustomSection = {
      id,
      layout,
      visible: true,
      kicker: 'بخش ویژه',
      title:
        layout === 'banner'
          ? 'تخفیف ویژه آخر هفته'
          : layout === 'image-text'
            ? 'چرا لوازم جانبی اصل بخریم؟'
            : layout === 'cards'
              ? 'مجموعه‌های منتخب فروشگاه'
              : 'درباره فروشگاه ما',
      body:
        layout === 'text'
          ? 'این متن را می‌توانید به دلخواه خود ویرایش کنید و خدمات یا معرفی فروشگاه را بنویسید.'
          : 'توضیح کوتاه خود را اینجا بنویسید تا مشتریان سریع‌تر با پیشنهاد شما آشنا شوند.',
      imageUrl: layout === 'text' ? '' : HERO_IMAGE_PATH,
      imagePosition: 'right',
      ctaLabel: layout === 'text' ? '' : 'مشاهده محصولات',
      ctaUrl: '#catalog',
      theme: layout === 'banner' ? 'dark' : 'white',
      cards:
        layout === 'cards'
          ? [
              {
                id: `card-${Date.now()}-1`,
                title: 'قاب و محافظ',
                subtitle: 'طراحی ظریف و مقاوم در برابر ضربه',
                imageUrl: CURATED_ASSETS[0]?.path ?? '',
                linkUrl: '#catalog',
              },
              {
                id: `card-${Date.now()}-2`,
                title: 'شارژر فست',
                subtitle: 'شارژ سریع و ایمن برای همه گوشی‌ها',
                imageUrl: CURATED_ASSETS[2]?.path ?? '',
                linkUrl: '#catalog',
              },
            ]
          : undefined,
    };

    updateSettings({
      customSections: [...customSections, newSection],
      sectionOrder: [...settings.sectionOrder, `custom:${id}`],
    });
    setExpandedId(id);
    setShowPicker(false);
  };

  const updateCustomSection = (id: string, patch: Partial<CustomSection>) => {
    updateSettings({
      customSections: customSections.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    });
  };

  const addCardToSection = (section: CustomSection) => {
    const existing = section.cards ?? [];
    if (existing.length >= 6) return;
    const newCard: CustomSectionCard = {
      id: `card-${Date.now()}`,
      title: 'عنوان کارت جدید',
      subtitle: 'توضیح کوتاه',
      imageUrl: CURATED_ASSETS[0]?.path ?? '',
      linkUrl: '#catalog',
    };
    updateCustomSection(section.id, { cards: [...existing, newCard] });
  };

  const updateCardInSection = (
    section: CustomSection,
    cardId: string,
    patch: Partial<CustomSectionCard>,
  ) => {
    updateCustomSection(section.id, {
      cards: (section.cards ?? []).map((c) => (c.id === cardId ? { ...c, ...patch } : c)),
    });
  };

  const removeCardFromSection = (section: CustomSection, cardId: string) => {
    updateCustomSection(section.id, {
      cards: (section.cards ?? []).filter((c) => c.id !== cardId),
    });
  };

  const handleImageFilePicked = async (file: File | undefined, isCard: boolean) => {
    const target = uploadTargetRef.current;
    uploadTargetRef.current = null;
    if (!file || !target) return;

    const url = await readAndResizeImage(file, {
      maxWidth: isCard ? 480 : 760,
      quality: 0.72,
    });

    const sec = customSections.find((s) => s.id === target.sectionId);
    if (!sec) return;
    if (isCard && target.cardId) {
      updateCardInSection(sec, target.cardId, { imageUrl: url });
    } else {
      updateCustomSection(sec.id, { imageUrl: url });
    }
  };

  const removedBuiltins = DEFAULT_SECTION_ORDER.filter(
    (key) => !settings.sectionOrder.includes(key),
  );

  return (
    <div className="space-y-4">
      {/* Hidden file inputs for custom section & card image uploads */}
      <input
        ref={sectionFileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          void handleImageFilePicked(e.target.files?.[0], false);
          e.target.value = '';
        }}
      />
      <input
        ref={cardFileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          void handleImageFilePicked(e.target.files?.[0], true);
          e.target.value = '';
        }}
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-[#071836]">ساخت، ویرایش و ترتیب بخش‌های صفحه</h3>
          <p className="text-[11px] text-[#4c5870]">
            بخش جدید با عکس و متن دلخواه بسازید، جای بخش‌ها را عوض کنید یا هر بخشی را حذف نمایید.
          </p>
        </div>
        <button
          type="button"
          disabled={customSections.length >= MAX_CUSTOM_SECTIONS}
          onClick={() => setShowPicker((v) => !v)}
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-[var(--color-accent)] px-3.5 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50"
        >
          <Plus className="h-4 w-4" />
          <span>افزودن بخش جدید</span>
        </button>
      </div>

      {/* Layout Picker */}
      {showPicker && (
        <div className="space-y-2.5 rounded-xl border border-[var(--color-accent)]/30 bg-[var(--color-accent-soft)] p-3.5">
          <p className="text-xs font-bold text-[#071836]">نوع چیدمان بخش جدید را انتخاب کنید:</p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {LAYOUT_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleAddCustomSection(opt.id)}
                  className="flex items-start gap-2.5 rounded-lg border border-[#dce6f7] bg-white p-3 text-right transition-colors hover:border-[var(--color-accent)]"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#071836]">{opt.label}</p>
                    <p className="text-[11px] text-[#4c5870]">{opt.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Unified Section List */}
      <ul className="space-y-2.5">
        {settings.sectionOrder.map((key, idx) => {
          const isCustom = key.startsWith('custom:');
          const customSec = isCustom
            ? customSections.find((s) => s.id === key.slice('custom:'.length))
            : undefined;

          if (isCustom && !customSec) return null;

          const builtinKey = isBuiltinKey(key) ? key : null;
          const visible = customSec
            ? customSec.visible
            : builtinKey
              ? isBuiltinVisible(builtinKey)
              : true;
          const title = customSec
            ? customSec.title || 'بخش دلخواه بدون عنوان'
            : builtinKey
              ? SECTION_LABELS[builtinKey]
              : key;
          const isExpanded = customSec ? expandedId === customSec.id : false;

          return (
            <li
              key={key}
              className="overflow-hidden rounded-xl border border-[#e2e6ef] bg-white"
            >
              <div className="flex items-center justify-between gap-2 px-3.5 py-2.5">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`truncate text-sm font-semibold ${
                        visible ? 'text-[#071836]' : 'text-[#9aa5b6] line-through'
                      }`}
                    >
                      {title}
                    </span>
                    <span className="shrink-0 rounded bg-[#f2f4f8] px-1.5 py-0.5 text-[10px] font-medium text-[#4c5870]">
                      {customSec
                        ? LAYOUT_OPTIONS.find((l) => l.id === customSec.layout)?.label || 'دلخواه'
                        : 'پیش‌فرض'}
                    </span>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  {customSec ? (
                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : customSec.id)}
                      className="inline-flex h-8 items-center gap-1 rounded-md border border-[var(--color-accent)]/35 bg-[var(--color-accent-soft)] px-2 text-[11px] font-semibold text-[var(--color-accent)]"
                    >
                      <span>{isExpanded ? 'بستن' : 'ویرایش'}</span>
                      {isExpanded ? (
                        <ChevronUp className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" />
                      )}
                    </button>
                  ) : (
                    builtinKey &&
                    onJumpToTab && (
                      <button
                        type="button"
                        onClick={() => onJumpToTab(BUILTIN_TO_TAB[builtinKey])}
                        className="h-8 rounded-md border border-[#e2e6ef] px-2 text-[11px] font-medium text-[#4c5870] hover:border-[var(--color-accent)] hover:text-[var(--color-accent)]"
                      >
                        ویرایش
                      </button>
                    )
                  )}

                  <button
                    type="button"
                    disabled={idx === 0}
                    aria-label="انتقال به بالا"
                    onClick={() => moveSection(idx, -1)}
                    className="flex h-8 w-8 items-center justify-center rounded-md border border-[#e2e6ef] text-[#4c5870] hover:bg-[#f5f7fa] disabled:opacity-35"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === settings.sectionOrder.length - 1}
                    aria-label="انتقال به پایین"
                    onClick={() => moveSection(idx, 1)}
                    className="flex h-8 w-8 items-center justify-center rounded-md border border-[#e2e6ef] text-[#4c5870] hover:bg-[#f5f7fa] disabled:opacity-35"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={visible ? 'مخفی کردن بخش' : 'نمایش بخش'}
                    onClick={() =>
                      customSec
                        ? updateCustomSection(customSec.id, { visible: !customSec.visible })
                        : builtinKey && toggleBuiltinVisibility(builtinKey)
                    }
                    className={`flex h-8 w-8 items-center justify-center rounded-md border transition-colors ${
                      visible
                        ? 'border-[var(--color-accent)]/30 bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                        : 'border-[#e2e6ef] text-[#748096]'
                    }`}
                  >
                    {visible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                  </button>
                  <button
                    type="button"
                    aria-label={`حذف بخش ${title}`}
                    onClick={() => handleRemoveFromOrder(key)}
                    className="flex h-8 w-8 items-center justify-center rounded-md border border-[#e2e6ef] text-[#748096] hover:border-[#fecaca] hover:bg-[#fef2f2] hover:text-[#ef394e]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Inline Custom Section Editor */}
              {customSec && isExpanded && (
                <div className="space-y-3.5 border-t border-[#e2e6ef] bg-[#f7f9fc] p-4">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-[11px] font-medium text-[#4c5870]">
                        نوع چیدمان
                      </label>
                      <select
                        value={customSec.layout}
                        onChange={(e) =>
                          updateCustomSection(customSec.id, {
                            layout: e.target.value as CustomSectionLayout,
                            cards:
                              e.target.value === 'cards' && !(customSec.cards?.length)
                                ? [
                                    {
                                      id: `card-${Date.now()}`,
                                      title: 'عنوان کارت',
                                      subtitle: 'توضیح کوتاه',
                                      imageUrl: CURATED_ASSETS[0]?.path ?? '',
                                      linkUrl: '#catalog',
                                    },
                                  ]
                                : customSec.cards,
                          })
                        }
                        className="h-9 w-full rounded-lg border border-[#d6d9df] bg-white px-2.5 text-xs text-[#071836]"
                      >
                        {LAYOUT_OPTIONS.map((o) => (
                          <option key={o.id} value={o.id}>
                            {o.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-medium text-[#4c5870]">
                        رنگ پس‌زمینه بخش
                      </label>
                      <select
                        value={customSec.theme}
                        onChange={(e) =>
                          updateCustomSection(customSec.id, {
                            theme: e.target.value as CustomSectionTheme,
                          })
                        }
                        className="h-9 w-full rounded-lg border border-[#d6d9df] bg-white px-2.5 text-xs text-[#071836]"
                      >
                        {THEME_OPTIONS.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-[11px] font-medium text-[#4c5870]">
                        روتیتر کوچک (اختیاری)
                      </label>
                      <input
                        type="text"
                        value={customSec.kicker ?? ''}
                        onChange={(e) =>
                          updateCustomSection(customSec.id, { kicker: e.target.value })
                        }
                        placeholder="مثلاً: پیشنهاد ویژه"
                        className="h-9 w-full rounded-lg border border-[#d6d9df] bg-white px-3 text-xs"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-medium text-[#4c5870]">
                        عنوان اصلی بخش
                      </label>
                      <input
                        type="text"
                        value={customSec.title}
                        onChange={(e) =>
                          updateCustomSection(customSec.id, { title: e.target.value })
                        }
                        className="h-9 w-full rounded-lg border border-[#d6d9df] bg-white px-3 text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-[#4c5870]">
                      متن توضیحات
                    </label>
                    <textarea
                      rows={3}
                      value={customSec.body}
                      onChange={(e) =>
                        updateCustomSection(customSec.id, { body: e.target.value })
                      }
                      className="w-full rounded-lg border border-[#d6d9df] bg-white px-3 py-2 text-xs leading-relaxed"
                    />
                  </div>

                  {/* Main image picker for banner & image-text */}
                  {(customSec.layout === 'banner' || customSec.layout === 'image-text') && (
                    <div className="space-y-2 rounded-lg border border-[#e2e6ef] bg-white p-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-[#071836]">تصویر بخش</span>
                        <div className="flex items-center gap-2">
                          {customSec.layout === 'image-text' && (
                            <select
                              value={customSec.imagePosition ?? 'right'}
                              onChange={(e) =>
                                updateCustomSection(customSec.id, {
                                  imagePosition: e.target.value as 'right' | 'left',
                                })
                              }
                              className="h-8 rounded border border-[#d6d9df] bg-white px-2 text-[11px]"
                            >
                              <option value="right">تصویر سمت چپ</option>
                              <option value="left">تصویر سمت راست</option>
                            </select>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              uploadTargetRef.current = { sectionId: customSec.id };
                              sectionFileInputRef.current?.click();
                            }}
                            className="inline-flex h-8 items-center gap-1 rounded-md border border-[var(--color-accent)] bg-[var(--color-accent-soft)] px-2.5 text-[11px] font-semibold text-[var(--color-accent)]"
                          >
                            <Upload className="h-3.5 w-3.5" />
                            <span>آپلود عکس</span>
                          </button>
                          {customSec.imageUrl && (
                            <button
                              type="button"
                              onClick={() => updateCustomSection(customSec.id, { imageUrl: '' })}
                              className="h-8 rounded-md border border-[#e2e6ef] px-2 text-[11px] text-[#748096] hover:text-[#ef394e]"
                            >
                              حذف عکس
                            </button>
                          )}
                        </div>
                      </div>
                      <input
                        type="url"
                        dir="ltr"
                        value={customSec.imageUrl ?? ''}
                        onChange={(e) =>
                          updateCustomSection(customSec.id, { imageUrl: e.target.value })
                        }
                        placeholder="یا لینک تصویر را اینجا وارد کنید (https://...)"
                        className="h-8 w-full rounded border border-[#d6d9df] px-2.5 text-left text-[11px]"
                      />
                      <div className="flex flex-wrap gap-1.5">
                        {CURATED_ASSETS.map((asset) => (
                          <button
                            key={asset.path}
                            type="button"
                            onClick={() =>
                              updateCustomSection(customSec.id, { imageUrl: asset.path })
                            }
                            className={`rounded border px-2 py-1 text-[10px] font-medium ${
                              customSec.imageUrl === asset.path
                                ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                                : 'border-[#e2e6ef] text-[#4c5870] hover:border-[#071836]'
                            }`}
                          >
                            {asset.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Cards editor */}
                  {customSec.layout === 'cards' && (
                    <div className="space-y-2.5 rounded-lg border border-[#e2e6ef] bg-white p-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-[#071836]">
                          کارت‌ها ({toFaDigits((customSec.cards ?? []).length)} از ۶)
                        </span>
                        <button
                          type="button"
                          disabled={(customSec.cards ?? []).length >= 6}
                          onClick={() => addCardToSection(customSec)}
                          className="inline-flex h-7 items-center gap-1 rounded border border-[var(--color-accent)] px-2 text-[11px] font-semibold text-[var(--color-accent)] disabled:opacity-40"
                        >
                          <Plus className="h-3 w-3" />
                          <span>افزودن کارت</span>
                        </button>
                      </div>
                      <ul className="space-y-2">
                        {(customSec.cards ?? []).map((card) => (
                          <li
                            key={card.id}
                            className="space-y-2 rounded-lg border border-[#e2e6ef] bg-[#f7f9fc] p-2.5"
                          >
                            <div className="flex items-center gap-2">
                              <input
                                type="text"
                                value={card.title}
                                onChange={(e) =>
                                  updateCardInSection(customSec, card.id, {
                                    title: e.target.value,
                                  })
                                }
                                placeholder="عنوان کارت"
                                className="h-8 flex-1 rounded border border-[#d6d9df] bg-white px-2.5 text-xs"
                              />
                              <button
                                type="button"
                                aria-label="آپلود عکس کارت"
                                onClick={() => {
                                  uploadTargetRef.current = {
                                    sectionId: customSec.id,
                                    cardId: card.id,
                                  };
                                  cardFileInputRef.current?.click();
                                }}
                                className="inline-flex h-8 items-center gap-1 rounded border border-[#d6d9df] bg-white px-2 text-[11px] text-[#4c5870] hover:border-[var(--color-accent)]"
                              >
                                <Upload className="h-3 w-3" />
                                <span>عکس</span>
                              </button>
                              <button
                                type="button"
                                aria-label="حذف کارت"
                                onClick={() => removeCardFromSection(customSec, card.id)}
                                className="flex h-8 w-8 items-center justify-center rounded border border-[#e2e6ef] bg-white text-[#748096] hover:text-[#ef394e]"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                            <input
                              type="text"
                              value={card.subtitle}
                              onChange={(e) =>
                                updateCardInSection(customSec, card.id, {
                                  subtitle: e.target.value,
                                })
                              }
                              placeholder="توضیح کوتاه کارت"
                              className="h-8 w-full rounded border border-[#d6d9df] bg-white px-2.5 text-xs"
                            />
                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                              <input
                                type="url"
                                dir="ltr"
                                value={card.imageUrl}
                                onChange={(e) =>
                                  updateCardInSection(customSec, card.id, {
                                    imageUrl: e.target.value,
                                  })
                                }
                                placeholder="لینک عکس کارت"
                                className="h-8 rounded border border-[#d6d9df] bg-white px-2.5 text-left text-[11px]"
                              />
                              <input
                                type="text"
                                dir="ltr"
                                value={card.linkUrl}
                                onChange={(e) =>
                                  updateCardInSection(customSec, card.id, {
                                    linkUrl: e.target.value,
                                  })
                                }
                                placeholder="#catalog یا https://..."
                                className="h-8 rounded border border-[#d6d9df] bg-white px-2.5 text-left text-[11px]"
                              />
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* CTA button */}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-[11px] font-medium text-[#4c5870]">
                        متن دکمه (اختیاری)
                      </label>
                      <input
                        type="text"
                        value={customSec.ctaLabel ?? ''}
                        onChange={(e) =>
                          updateCustomSection(customSec.id, { ctaLabel: e.target.value })
                        }
                        placeholder="مثلاً: مشاهده محصولات"
                        className="h-9 w-full rounded-lg border border-[#d6d9df] bg-white px-3 text-xs"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-medium text-[#4c5870]">
                        لینک دکمه (#catalog، #amazing-deals یا https://...)
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        value={customSec.ctaUrl ?? ''}
                        onChange={(e) =>
                          updateCustomSection(customSec.id, { ctaUrl: e.target.value })
                        }
                        placeholder="#catalog"
                        className="h-9 w-full rounded-lg border border-[#d6d9df] bg-white px-3 text-left text-xs"
                      />
                    </div>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {/* Restore removed default sections */}
      {removedBuiltins.length > 0 && (
        <div className="space-y-2 rounded-lg border border-dashed border-[#d6d9df] bg-[#f7f9fc] p-3">
          <p className="text-[11px] font-semibold text-[#4c5870]">
            بخش‌های پیش‌فرض حذف‌شده (برای بازگرداندن کلیک کنید):
          </p>
          <div className="flex flex-wrap gap-1.5">
            {removedBuiltins.map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => handleRestoreBuiltin(key)}
                className="inline-flex h-8 items-center gap-1 rounded-md border border-[#d6d9df] bg-white px-2.5 text-[11px] font-medium text-[#071836] hover:border-[var(--color-accent)] hover:text-[var(--color-accent)]"
              >
                <RotateCcw className="h-3 w-3" />
                <span>{SECTION_LABELS[key]}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
