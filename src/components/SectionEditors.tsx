import { useRef, useState } from 'react';
import {
  Download,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  AdminTabId,
  CategoryItem,
  DealsTheme,
  IconKey,
  StoreBackupPayload,
  StoreSettings,
  TrustItem,
} from '../types/store';
import {
  ACCENT_PRESETS,
  BRAND_LOGO_PATH,
  CURATED_ASSETS,
  HERO_IMAGE_PATH,
  ICON_OPTIONS,
  toFaDigits,
} from '../data/initialData';
import { readAndResizeImage } from '../utils/imageUpload';
import { DynamicIcon } from './DynamicIcon';
import { CustomSectionsBuilder } from './CustomSectionsBuilder';

interface SectionEditorsProps {
  tab: Exclude<AdminTabId, 'products' | 'orders'>;
  settings: StoreSettings;
  categories: CategoryItem[];
  trustItems: TrustItem[];
  onChangeSettings: (next: StoreSettings) => void;
  onChangeCategories: (next: CategoryItem[]) => void;
  onChangeTrustItems: (next: TrustItem[]) => void;
  onJumpToTab?: (tab: AdminTabId) => void;
  onExportBackup: () => void;
  onImportBackup: (payload: StoreBackupPayload) => void;
  onResetAll: () => void;
}

export function SectionEditors({
  tab,
  settings,
  categories,
  trustItems,
  onChangeSettings,
  onChangeCategories,
  onChangeTrustItems,
  onJumpToTab,
  onExportBackup,
  onImportBackup,
  onResetAll,
}: SectionEditorsProps) {
  const logoInputRef = useRef<HTMLInputElement>(null);
  const heroInputRef = useRef<HTMLInputElement>(null);
  const backupInputRef = useRef<HTMLInputElement>(null);

  const [newCatLabel, setNewCatLabel] = useState('');
  const [newCatIcon, setNewCatIcon] = useState<IconKey>('smartphone');
  const [newTrustLabel, setNewTrustLabel] = useState('');
  const [newTrustIcon, setNewTrustIcon] = useState<IconKey>('shield');
  const [confirmReset, setConfirmReset] = useState(false);
  const [importError, setImportError] = useState('');

  const updateSetting = <K extends keyof StoreSettings>(key: K, value: StoreSettings[K]) => {
    onChangeSettings({ ...settings, [key]: value });
  };

  const handleLogoUpload = async (file: File | undefined) => {
    if (!file) return;
    const url = await readAndResizeImage(file, {
      maxWidth: 480,
      quality: 0.9,
      preserveAlpha: true,
    });
    updateSetting('logoUrl', url);
  };

  const handleHeroUpload = async (file: File | undefined) => {
    if (!file) return;
    const url = await readAndResizeImage(file, { maxWidth: 1280, quality: 0.84 });
    updateSetting('heroImage', url);
  };

  const handleImportFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as StoreBackupPayload;
      if (!parsed.settings || !Array.isArray(parsed.products)) {
        setImportError('فرمت فایل پشتیبان معتبر نیست.');
        return;
      }
      setImportError('');
      onImportBackup(parsed);
    } catch {
      setImportError('خواندن فایل JSON ناموفق بود.');
    }
  };

  if (tab === 'layout') {
    return (
      <div className="space-y-5">
        <CustomSectionsBuilder
          settings={settings}
          onChangeSettings={onChangeSettings}
          onJumpToTab={onJumpToTab}
        />

        <div className="space-y-3 border-t border-[#e2e6ef] pt-5">
          <h3 className="text-sm font-bold text-[#071836]">رنگ اصلی سایت</h3>
          <div className="flex flex-wrap gap-2">
            {ACCENT_PRESETS.map((preset) => (
              <button
                key={preset.hex}
                type="button"
                onClick={() => updateSetting('accentColor', preset.hex)}
                className={`inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-xs font-medium transition-colors ${
                  settings.accentColor.toLowerCase() === preset.hex.toLowerCase()
                    ? 'border-[#071836] bg-[#f5f7fa] text-[#071836]'
                    : 'border-[#e2e6ef] bg-white text-[#4c5870]'
                }`}
              >
                <span
                  className="h-3.5 w-3.5 rounded-full border border-black/10"
                  style={{ backgroundColor: preset.hex }}
                />
                <span>{preset.label}</span>
              </button>
            ))}
          </div>
          <label className="flex items-center gap-3 text-xs font-medium text-[#4c5870]">
            <span>رنگ دلخواه:</span>
            <input
              type="color"
              value={settings.accentColor}
              onChange={(e) => updateSetting('accentColor', e.target.value)}
              className="h-9 w-14 cursor-pointer rounded border border-[#d6d9df] bg-white p-0.5"
            />
            <span dir="ltr" className="tabular-nums text-[#071836]">
              {settings.accentColor}
            </span>
          </label>
        </div>

        <div className="space-y-3 border-t border-[#e2e6ef] pt-5">
          <h3 className="text-sm font-bold text-[#071836]">تنظیمات هزینه ارسال</h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-[#4c5870]">سقف ارسال رایگان (تومان)</label>
              <input
                type="number"
                dir="ltr"
                value={settings.freeShippingThreshold}
                onChange={(e) =>
                  updateSetting('freeShippingThreshold', Math.max(0, Number(e.target.value) || 0))
                }
                className="h-10 w-full rounded-lg border border-[#d6d9df] px-3 text-right text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#4c5870]">هزینه ارسال عادی (تومان)</label>
              <input
                type="number"
                dir="ltr"
                value={settings.flatShippingFee}
                onChange={(e) =>
                  updateSetting('flatShippingFee', Math.max(0, Number(e.target.value) || 0))
                }
                className="h-10 w-full rounded-lg border border-[#d6d9df] px-3 text-right text-sm tabular-nums"
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (tab === 'brand') {
    return (
      <div className="space-y-4">
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-[#071836]">لوگوی برند</label>
          <div className="flex items-center gap-3 rounded-lg border border-[#e2e6ef] bg-[#f7f9fc] p-3">
            <img
              src={settings.logoUrl || BRAND_LOGO_PATH}
              alt={settings.brandName}
              className="h-10 w-auto max-w-[140px] rounded bg-white object-contain p-1"
            />
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => logoInputRef.current?.click()}
                className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[var(--color-accent)]/35 bg-white px-3 text-xs font-semibold text-[var(--color-accent)]"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>آپلود لوگو</span>
              </button>
              <input
                ref={logoInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleLogoUpload(e.target.files?.[0])}
              />
              {settings.logoUrl !== BRAND_LOGO_PATH && (
                <button
                  type="button"
                  onClick={() => updateSetting('logoUrl', BRAND_LOGO_PATH)}
                  className="h-8 rounded-md border border-[#d6d9df] bg-white px-3 text-xs text-[#4c5870]"
                >
                  بازگشت به لوگوی اصلی
                </button>
              )}
            </div>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-[#4c5870]">نام برند / فروشگاه</label>
          <input
            type="text"
            value={settings.brandName}
            onChange={(e) => updateSetting('brandName', e.target.value)}
            className="h-10 w-full rounded-lg border border-[#d6d9df] px-3 text-sm"
          />
        </div>

        <div className="space-y-2 rounded-lg border border-[#e2e6ef] bg-[#f7f9fc] p-3.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#071836]">نوار اطلاع‌رسانی بالای سایت</span>
            <label className="flex items-center gap-1.5 text-xs">
              <input
                type="checkbox"
                checked={settings.showAnnouncement}
                onChange={(e) => updateSetting('showAnnouncement', e.target.checked)}
                className="h-4 w-4 accent-[var(--color-accent)]"
              />
              <span>نمایش</span>
            </label>
          </div>
          <input
            type="text"
            value={settings.announcement}
            onChange={(e) => updateSetting('announcement', e.target.value)}
            className="h-9 w-full rounded-md border border-[#d6d9df] bg-white px-3 text-sm"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-[#4c5870]">
            متن راهنمای نوار جستجو
          </label>
          <input
            type="text"
            value={settings.searchPlaceholder}
            onChange={(e) => updateSetting('searchPlaceholder', e.target.value)}
            className="h-10 w-full rounded-lg border border-[#d6d9df] px-3 text-sm"
          />
        </div>

        <div className="space-y-2 border-t border-[#e2e6ef] pt-4">
          <h3 className="text-xs font-semibold text-[#071836]">عناوین منوی بالای سایت</h3>
          <div className="grid grid-cols-2 gap-2.5">
            {(
              [
                { key: 'deals', label: 'لینک اول' },
                { key: 'categories', label: 'لینک دوم' },
                { key: 'catalog', label: 'لینک سوم' },
                { key: 'admin', label: 'دکمه مدیریت' },
                { key: 'cart', label: 'دکمه سبد خرید' },
              ] as const
            ).map((item) => (
              <div key={item.key}>
                <label className="mb-1 block text-[11px] text-[#748096]">{item.label}</label>
                <input
                  type="text"
                  value={settings.navLabels[item.key]}
                  onChange={(e) =>
                    updateSetting('navLabels', {
                      ...settings.navLabels,
                      [item.key]: e.target.value,
                    })
                  }
                  className="h-9 w-full rounded-md border border-[#d6d9df] px-2.5 text-xs"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (tab === 'hero') {
    return (
      <div className="space-y-4">
        <label className="flex items-center justify-between rounded-lg border border-[#e2e6ef] bg-[#f7f9fc] px-3.5 py-2.5 text-xs font-semibold text-[#071836]">
          <span>نمایش بنر اصلی در صفحه اول</span>
          <input
            type="checkbox"
            checked={settings.showHero}
            onChange={(e) => updateSetting('showHero', e.target.checked)}
            className="h-4 w-4 accent-[var(--color-accent)]"
          />
        </label>

        <div>
          <label className="mb-1 block text-xs font-medium text-[#4c5870]">تیتر کوچک بالایی</label>
          <input
            type="text"
            value={settings.heroKicker}
            onChange={(e) => updateSetting('heroKicker', e.target.value)}
            className="h-10 w-full rounded-lg border border-[#d6d9df] px-3 text-sm"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-[#4c5870]">تیتر اصلی</label>
          <input
            type="text"
            value={settings.heroTitle}
            onChange={(e) => updateSetting('heroTitle', e.target.value)}
            className="h-10 w-full rounded-lg border border-[#d6d9df] px-3 text-sm"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-[#4c5870]">توضیح زیر تیتر</label>
          <textarea
            rows={3}
            value={settings.heroSubtitle}
            onChange={(e) => updateSetting('heroSubtitle', e.target.value)}
            className="w-full rounded-lg border border-[#d6d9df] px-3 py-2 text-sm"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#4c5870]">دکمه اصلی</label>
            <input
              type="text"
              value={settings.heroPrimaryCta}
              onChange={(e) => updateSetting('heroPrimaryCta', e.target.value)}
              className="h-9 w-full rounded-md border border-[#d6d9df] px-2.5 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#4c5870]">دکمه دوم</label>
            <input
              type="text"
              value={settings.heroSecondaryCta}
              onChange={(e) => updateSetting('heroSecondaryCta', e.target.value)}
              className="h-9 w-full rounded-md border border-[#d6d9df] px-2.5 text-xs"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-semibold text-[#071836]">تصویر بنر اصلی</label>
          <div className="aspect-[16/9] w-full overflow-hidden rounded-lg border border-[#e2e6ef] bg-[#f5f7fa]">
            <img
              src={settings.heroImage || HERO_IMAGE_PATH}
              alt="بنر اصلی"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => heroInputRef.current?.click()}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--color-accent)]/35 bg-white px-3 text-xs font-semibold text-[var(--color-accent)]"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>آپلود تصویر بنر</span>
            </button>
            <input
              ref={heroInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleHeroUpload(e.target.files?.[0])}
            />
            <select
              aria-label="تصاویر آماده بنر"
              value={CURATED_ASSETS.some((a) => a.path === settings.heroImage) ? settings.heroImage : ''}
              onChange={(e) => {
                if (e.target.value) updateSetting('heroImage', e.target.value);
              }}
              className="h-9 rounded-lg border border-[#d6d9df] bg-white px-2.5 text-xs"
            >
              <option value="">انتخاب تصویر آماده</option>
              {CURATED_ASSETS.map((a) => (
                <option key={a.path} value={a.path}>
                  {a.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-2 border-t border-[#e2e6ef] pt-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#071836]">نکات کوتاه زیر دکمه‌ها</span>
            <button
              type="button"
              onClick={() => updateSetting('heroHighlights', [...settings.heroHighlights, ''])}
              className="inline-flex items-center gap-1 text-xs text-[var(--color-accent)]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>افزودن</span>
            </button>
          </div>
          {settings.heroHighlights.map((item, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <input
                type="text"
                value={item}
                onChange={(e) =>
                  updateSetting(
                    'heroHighlights',
                    settings.heroHighlights.map((h, i) => (i === idx ? e.target.value : h)),
                  )
                }
                className="h-8 flex-1 rounded-md border border-[#d6d9df] px-2.5 text-xs"
              />
              <button
                type="button"
                aria-label="حذف نکته"
                onClick={() =>
                  updateSetting(
                    'heroHighlights',
                    settings.heroHighlights.filter((_, i) => i !== idx),
                  )
                }
                className="flex h-8 w-8 items-center justify-center rounded text-[#748096] hover:text-[#ef394e]"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (tab === 'categories') {
    return (
      <div className="space-y-4">
        <label className="flex items-center justify-between rounded-lg border border-[#e2e6ef] bg-[#f7f9fc] px-3.5 py-2.5 text-xs font-semibold text-[#071836]">
          <span>نمایش بخش دسته‌بندی‌ها</span>
          <input
            type="checkbox"
            checked={settings.showCategories}
            onChange={(e) => updateSetting('showCategories', e.target.checked)}
            className="h-4 w-4 accent-[var(--color-accent)]"
          />
        </label>

        <div>
          <label className="mb-1 block text-xs font-medium text-[#4c5870]">تیتر بخش دسته‌بندی‌ها</label>
          <input
            type="text"
            value={settings.categoriesTitle}
            onChange={(e) => updateSetting('categoriesTitle', e.target.value)}
            className="h-10 w-full rounded-lg border border-[#d6d9df] px-3 text-sm"
          />
        </div>

        <div className="space-y-2 border-t border-[#e2e6ef] pt-4">
          <h3 className="text-xs font-semibold text-[#071836]">افزودن دسته‌بندی جدید</h3>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={newCatLabel}
              onChange={(e) => setNewCatLabel(e.target.value)}
              placeholder="مثلاً: اسپیکر بلوتوثی"
              className="h-9 flex-1 rounded-md border border-[#d6d9df] px-2.5 text-xs"
            />
            <select
              value={newCatIcon}
              onChange={(e) => setNewCatIcon(e.target.value as IconKey)}
              className="h-9 rounded-md border border-[#d6d9df] bg-white px-2 text-xs"
            >
              {ICON_OPTIONS.map((opt) => (
                <option key={opt.key} value={opt.key}>
                  {opt.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => {
                if (!newCatLabel.trim()) return;
                onChangeCategories([
                  ...categories,
                  { id: `cat-${Date.now()}`, label: newCatLabel.trim(), icon: newCatIcon },
                ]);
                setNewCatLabel('');
              }}
              className="inline-flex h-9 items-center gap-1 rounded-md bg-[var(--color-accent)] px-3 text-xs font-semibold text-white whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>افزودن</span>
            </button>
          </div>
        </div>

        <ul className="space-y-2 border-t border-[#e2e6ef] pt-4">
          {categories.map((cat) => (
            <li key={cat.id} className="flex items-center gap-2">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#f5f7fa] text-[#071836]">
                <DynamicIcon icon={cat.icon} className="h-4 w-4" />
              </span>
              <input
                type="text"
                value={cat.label}
                onChange={(e) =>
                  onChangeCategories(
                    categories.map((c) => (c.id === cat.id ? { ...c, label: e.target.value } : c)),
                  )
                }
                className="h-9 flex-1 rounded-md border border-[#d6d9df] px-2.5 text-xs"
              />
              <select
                value={cat.icon}
                onChange={(e) =>
                  onChangeCategories(
                    categories.map((c) =>
                      c.id === cat.id ? { ...c, icon: e.target.value as IconKey } : c,
                    ),
                  )
                }
                className="h-9 rounded-md border border-[#d6d9df] bg-white px-2 text-xs"
              >
                {ICON_OPTIONS.map((opt) => (
                  <option key={opt.key} value={opt.key}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                aria-label={`حذف ${cat.label}`}
                onClick={() => onChangeCategories(categories.filter((c) => c.id !== cat.id))}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-[#748096] hover:text-[#ef394e]"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  if (tab === 'deals') {
    return (
      <div className="space-y-4">
        <label className="flex items-center justify-between rounded-lg border border-[#e2e6ef] bg-[#f7f9fc] px-3.5 py-2.5 text-xs font-semibold text-[#071836]">
          <span>نمایش نوار پیشنهاد شگفت‌انگیز</span>
          <input
            type="checkbox"
            checked={settings.showDeals}
            onChange={(e) => updateSetting('showDeals', e.target.checked)}
            className="h-4 w-4 accent-[var(--color-accent)]"
          />
        </label>

        <div>
          <label className="mb-1 block text-xs font-medium text-[#4c5870]">تیتر بخش</label>
          <input
            type="text"
            value={settings.dealsTitle}
            onChange={(e) => updateSetting('dealsTitle', e.target.value)}
            className="h-10 w-full rounded-lg border border-[#d6d9df] px-3 text-sm"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-[#4c5870]">تیتر بخش همه محصولات</label>
          <input
            type="text"
            value={settings.catalogTitle}
            onChange={(e) => updateSetting('catalogTitle', e.target.value)}
            className="h-10 w-full rounded-lg border border-[#d6d9df] px-3 text-sm"
          />
        </div>

        <label className="flex items-center gap-2 text-xs font-medium text-[#071836]">
          <input
            type="checkbox"
            checked={settings.showDealsTimer}
            onChange={(e) => updateSetting('showDealsTimer', e.target.checked)}
            className="h-4 w-4 accent-[var(--color-accent)]"
          />
          <span>نمایش تایمر شمارش معکوس</span>
        </label>

        <div className="space-y-2">
          <span className="block text-xs font-medium text-[#4c5870]">رنگ پس‌زمینه نوار شگفت‌انگیز</span>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: 'zarix', label: 'آبی ZARIX' },
                { id: 'navy', label: 'سرمه‌ای تیره' },
                { id: 'crimson', label: 'قرمز دیجی‌کالایی' },
              ] as { id: DealsTheme; label: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => updateSetting('dealsTheme', opt.id)}
                className={`h-9 rounded-lg border text-xs font-medium ${
                  settings.dealsTheme === opt.id
                    ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                    : 'border-[#d6d9df] bg-white text-[#4c5870]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-[#4c5870]">
            تعداد کالا در نوار شگفت‌انگیز ({toFaDigits(settings.dealsLimit)} کالا)
          </label>
          <input
            type="range"
            min={3}
            max={6}
            value={settings.dealsLimit}
            onChange={(e) => updateSetting('dealsLimit', Number(e.target.value))}
            className="w-full accent-[var(--color-accent)]"
          />
        </div>

        <p className="rounded-lg border border-[#e2e6ef] bg-[#f7f9fc] p-3 text-xs leading-relaxed text-[#4c5870]">
          برای اینکه کالایی داخل نوار شگفت‌انگیز نمایش داده شود، از تب «محصولات» گزینه ویرایش آن
          کالا را بزنید و تیک «پیشنهاد شگفت‌انگیز» را فعال کنید.
        </p>
      </div>
    );
  }

  if (tab === 'trust') {
    return (
      <div className="space-y-4">
        <label className="flex items-center justify-between rounded-lg border border-[#e2e6ef] bg-[#f7f9fc] px-3.5 py-2.5 text-xs font-semibold text-[#071836]">
          <span>نمایش نوار ضمانت‌ها و خدمات</span>
          <input
            type="checkbox"
            checked={settings.showTrust}
            onChange={(e) => updateSetting('showTrust', e.target.checked)}
            className="h-4 w-4 accent-[var(--color-accent)]"
          />
        </label>

        <div className="flex items-center gap-2">
          <input
            type="text"
            value={newTrustLabel}
            onChange={(e) => setNewTrustLabel(e.target.value)}
            placeholder="مثلاً: ضمانت تعویض ۴۸ ساعته"
            className="h-9 flex-1 rounded-md border border-[#d6d9df] px-2.5 text-xs"
          />
          <select
            value={newTrustIcon}
            onChange={(e) => setNewTrustIcon(e.target.value as IconKey)}
            className="h-9 rounded-md border border-[#d6d9df] bg-white px-2 text-xs"
          >
            {ICON_OPTIONS.map((opt) => (
              <option key={opt.key} value={opt.key}>
                {opt.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => {
              if (!newTrustLabel.trim()) return;
              onChangeTrustItems([
                ...trustItems,
                { id: `tr-${Date.now()}`, label: newTrustLabel.trim(), icon: newTrustIcon },
              ]);
              setNewTrustLabel('');
            }}
            className="inline-flex h-9 items-center gap-1 rounded-md bg-[var(--color-accent)] px-3 text-xs font-semibold text-white whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>افزودن</span>
          </button>
        </div>

        <ul className="space-y-2 border-t border-[#e2e6ef] pt-3">
          {trustItems.map((item) => (
            <li key={item.id} className="flex items-center gap-2">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#f5f7fa] text-[var(--color-accent)]">
                <DynamicIcon icon={item.icon} className="h-4 w-4" />
              </span>
              <input
                type="text"
                value={item.label}
                onChange={(e) =>
                  onChangeTrustItems(
                    trustItems.map((t) => (t.id === item.id ? { ...t, label: e.target.value } : t)),
                  )
                }
                className="h-9 flex-1 rounded-md border border-[#d6d9df] px-2.5 text-xs"
              />
              <button
                type="button"
                aria-label={`حذف ${item.label}`}
                onClick={() => onChangeTrustItems(trustItems.filter((t) => t.id !== item.id))}
                className="flex h-9 w-9 items-center justify-center rounded-md text-[#748096] hover:text-[#ef394e]"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  if (tab === 'footer') {
    return (
      <div className="space-y-4">
        <div>
          <label className="mb-1 block text-xs font-medium text-[#4c5870]">توضیح معرفی فروشگاه در فوتر</label>
          <textarea
            rows={3}
            value={settings.footerDescription}
            onChange={(e) => updateSetting('footerDescription', e.target.value)}
            className="w-full rounded-lg border border-[#d6d9df] px-3 py-2 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-[11px] text-[#748096]">تیتر ستون ۱</label>
            <input
              type="text"
              value={settings.footerCategoriesHeading}
              onChange={(e) => updateSetting('footerCategoriesHeading', e.target.value)}
              className="h-9 w-full rounded-md border border-[#d6d9df] px-2.5 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] text-[#748096]">تیتر ستون ۲</label>
            <input
              type="text"
              value={settings.footerSupportHeading}
              onChange={(e) => updateSetting('footerSupportHeading', e.target.value)}
              className="h-9 w-full rounded-md border border-[#d6d9df] px-2.5 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] text-[#748096]">تیتر ستون ۳</label>
            <input
              type="text"
              value={settings.footerContactHeading}
              onChange={(e) => updateSetting('footerContactHeading', e.target.value)}
              className="h-9 w-full rounded-md border border-[#d6d9df] px-2.5 text-xs"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#4c5870]">شماره تماس</label>
            <input
              type="text"
              value={settings.phone}
              onChange={(e) => updateSetting('phone', e.target.value)}
              className="h-9 w-full rounded-md border border-[#d6d9df] px-3 text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#4c5870]">اینستاگرام</label>
            <input
              type="text"
              dir="ltr"
              value={settings.instagram}
              onChange={(e) => updateSetting('instagram', e.target.value)}
              className="h-9 w-full rounded-md border border-[#d6d9df] px-3 text-left text-sm"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-[#4c5870]">ایمیل پشتیبانی</label>
          <input
            type="email"
            dir="ltr"
            value={settings.email}
            onChange={(e) => updateSetting('email', e.target.value)}
            className="h-9 w-full rounded-md border border-[#d6d9df] px-3 text-left text-sm"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-[#4c5870]">نشانی فروشگاه</label>
          <input
            type="text"
            value={settings.address}
            onChange={(e) => updateSetting('address', e.target.value)}
            className="h-9 w-full rounded-md border border-[#d6d9df] px-3 text-sm"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-[#4c5870]">متن کپی‌رایت</label>
          <input
            type="text"
            value={settings.copyrightText}
            onChange={(e) => updateSetting('copyrightText', e.target.value)}
            className="h-9 w-full rounded-md border border-[#d6d9df] px-3 text-sm"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2 rounded-xl border border-[#e2e6ef] bg-[#f7f9fc] p-4">
        <h3 className="text-sm font-bold text-[#071836]">پشتیبان‌گیری از کل سایت</h3>
        <p className="text-xs leading-relaxed text-[#4c5870]">
          می‌توانید تمام محصولات، عکس‌های آپلود شده، دسته‌بندی‌ها و متن‌های سایت را به‌صورت یک
          فایل JSON دانلود کنید تا روی دستگاه دیگر یا نسخه آنلاین بازیابی کنید.
        </p>
        <div className="flex flex-wrap gap-2 pt-2">
          <button
            type="button"
            onClick={onExportBackup}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[var(--color-accent)] px-4 text-xs font-semibold text-white hover:bg-[var(--color-accent-hover)]"
          >
            <Download className="h-4 w-4" />
            <span>دانلود فایل پشتیبان (JSON)</span>
          </button>
          <button
            type="button"
            onClick={() => backupInputRef.current?.click()}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#d6d9df] bg-white px-4 text-xs font-semibold text-[#071836] hover:bg-[#f5f7fa]"
          >
            <Upload className="h-4 w-4" />
            <span>بازیابی از فایل</span>
          </button>
          <input
            ref={backupInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => handleImportFile(e.target.files?.[0])}
          />
        </div>
        {importError && <p className="text-xs font-medium text-[#ef394e]">{importError}</p>}
      </div>

      <div className="space-y-2.5 rounded-xl border border-[#e2e6ef] bg-white p-4">
        <h3 className="text-sm font-bold text-[#071836]">بازنشانی به حالت پیش‌فرض</h3>
        <p className="text-xs text-[#4c5870]">
          تمام تغییرات متن، رنگ، دسته‌بندی‌ها و محصولات به نسخه اولیه ZARIX بازمی‌گردد.
        </p>
        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#ef394e]/35 px-4 text-xs font-semibold text-[#ef394e] hover:bg-[#fef2f3]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>بازنشانی کامل</span>
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onResetAll();
                setConfirmReset(false);
              }}
              className="h-9 rounded-lg bg-[#ef394e] px-4 text-xs font-semibold text-white"
            >
              بله، بازنشانی شود
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="h-9 rounded-lg border border-[#d6d9df] px-4 text-xs text-[#4c5870]"
            >
              انصراف
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
