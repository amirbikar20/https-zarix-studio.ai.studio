import { useState } from 'react';
import { Headphones, Plus, Trash2 } from 'lucide-react';
import {
  AccountSectionConfig,
  CouponType,
  DiscountCoupon,
  StoreSettings,
  SupportMessage,
} from '../types/store';
import { formatToman, toFaDigits } from '../data/initialData';

interface AccountEditorTabProps {
  settings: StoreSettings;
  coupons: DiscountCoupon[];
  messages: SupportMessage[];
  onChangeSettings: (next: StoreSettings) => void;
  onChangeCoupons: (next: DiscountCoupon[]) => void;
  onOpenSupportTab: () => void;
}

export function AccountEditorTab({
  settings,
  coupons,
  messages,
  onChangeSettings,
  onChangeCoupons,
  onOpenSupportTab,
}: AccountEditorTabProps) {
  const cfg = settings.account;

  const [newCode, setNewCode] = useState('');
  const [newType, setNewType] = useState<CouponType>('percent');
  const [newValue, setNewValue] = useState('10');
  const [newMinOrder, setNewMinOrder] = useState('500000');
  const [newDesc, setNewDesc] = useState('');

  const updateCfg = <K extends keyof AccountSectionConfig>(
    key: K,
    value: AccountSectionConfig[K],
  ) => {
    onChangeSettings({
      ...settings,
      account: {
        ...cfg,
        [key]: value,
      },
    });
  };

  const handleAddCoupon = () => {
    const cleanCode = newCode.trim().toUpperCase().replace(/\s+/g, '');
    const numericVal = Math.max(1, Number(newValue) || 0);
    if (!cleanCode || numericVal <= 0) return;

    onChangeCoupons([
      {
        id: `cp-${Date.now()}`,
        code: cleanCode,
        type: newType,
        value: numericVal,
        minOrder: Math.max(0, Number(newMinOrder) || 0),
        description:
          newDesc.trim() ||
          (newType === 'percent'
            ? `${toFaDigits(numericVal)} درصد تخفیف`
            : `${formatToman(numericVal)} تخفیف`),
        active: true,
      },
      ...coupons,
    ]);
    setNewCode('');
    setNewDesc('');
  };

  return (
    <div className="space-y-6">
      {/* Main Account Toggles */}
      <div className="space-y-3 rounded-xl border border-[#e2e6ef] bg-[#f7f9fc] p-4">
        <label className="flex items-center justify-between text-xs font-bold text-[#071836]">
          <span>نمایش آیکون حساب مشتریان کنار سبد خرید</span>
          <input
            type="checkbox"
            checked={cfg.enabled}
            onChange={(e) => updateCfg('enabled', e.target.checked)}
            className="h-4 w-4 accent-[var(--color-accent)]"
          />
        </label>

        <div>
          <label className="mb-1 block text-xs text-[#4c5870]">عنوان دکمه / پنل</label>
          <input
            type="text"
            value={cfg.headerLabel}
            onChange={(e) => updateCfg('headerLabel', e.target.value)}
            className="h-9 w-full rounded-md border border-[#d6d9df] bg-white px-3 text-sm"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs text-[#4c5870]">تیتر صفحه ورود</label>
          <input
            type="text"
            value={cfg.loginTitle}
            onChange={(e) => updateCfg('loginTitle', e.target.value)}
            className="h-9 w-full rounded-md border border-[#d6d9df] bg-white px-3 text-sm"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs text-[#4c5870]">توضیح زیر تیتر ورود</label>
          <textarea
            rows={2}
            value={cfg.loginSubtitle}
            onChange={(e) => updateCfg('loginSubtitle', e.target.value)}
            className="w-full rounded-md border border-[#d6d9df] bg-white px-3 py-2 text-xs"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs text-[#4c5870]">متن قوانین حریم خصوصی</label>
          <input
            type="text"
            value={cfg.termsNote}
            onChange={(e) => updateCfg('termsNote', e.target.value)}
            className="h-9 w-full rounded-md border border-[#d6d9df] bg-white px-3 text-xs"
          />
        </div>
      </div>

      {/* Customer Dashboard Tabs Toggle */}
      <div className="space-y-2.5 border-t border-[#e2e6ef] pt-4">
        <h3 className="text-sm font-bold text-[#071836]">بخش‌های فعال داخل حساب مشتری</h3>
        <div className="grid grid-cols-2 gap-2.5 text-xs font-medium text-[#071836] sm:grid-cols-3">
          {(
            [
              { key: 'showLoyalty', label: 'باشگاه و امتیاز' },
              { key: 'showOrdersTab', label: 'سفارش‌های من' },
              { key: 'showAddressesTab', label: 'نشانی‌های من' },
              { key: 'showWishlistTab', label: 'علاقه‌مندی‌ها' },
              { key: 'showCouponsTab', label: 'کدهای تخفیف' },
              { key: 'showSupportTab', label: 'پشتیبانی و پیام' },
            ] as const
          ).map((item) => (
            <label
              key={item.key}
              className="flex items-center gap-2 rounded-lg border border-[#e2e6ef] bg-white px-3 py-2"
            >
              <input
                type="checkbox"
                checked={cfg[item.key]}
                onChange={(e) => updateCfg(item.key, e.target.checked)}
                className="h-4 w-4 accent-[var(--color-accent)]"
              />
              <span>{item.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Loyalty Club Settings */}
      <div className="space-y-3 border-t border-[#e2e6ef] pt-4">
        <h3 className="text-sm font-bold text-[#071836]">تنظیمات باشگاه مشتریان و امتیاز</h3>
        <div>
          <label className="mb-1 block text-xs text-[#4c5870]">نام باشگاه مشتریان</label>
          <input
            type="text"
            value={cfg.loyaltyClubName}
            onChange={(e) => updateCfg('loyaltyClubName', e.target.value)}
            className="h-9 w-full rounded-md border border-[#d6d9df] px-3 text-sm"
          />
        </div>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div>
            <label className="mb-1 block text-[11px] text-[#4c5870]">امتیاز ثبت‌نام</label>
            <input
              type="number"
              dir="ltr"
              min={0}
              value={cfg.welcomePoints}
              onChange={(e) => updateCfg('welcomePoints', Math.max(0, Number(e.target.value) || 0))}
              className="h-9 w-full rounded-md border border-[#d6d9df] px-2 text-right text-xs tabular-nums"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] text-[#4c5870]">امتیاز هر خرید</label>
            <input
              type="number"
              dir="ltr"
              min={0}
              value={cfg.pointsPerOrder}
              onChange={(e) => updateCfg('pointsPerOrder', Math.max(0, Number(e.target.value) || 0))}
              className="h-9 w-full rounded-md border border-[#d6d9df] px-2 text-right text-xs tabular-nums"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] text-[#4c5870]">حد سطح نقره‌ای</label>
            <input
              type="number"
              dir="ltr"
              min={1}
              value={cfg.silverThreshold}
              onChange={(e) =>
                updateCfg('silverThreshold', Math.max(1, Number(e.target.value) || 1))
              }
              className="h-9 w-full rounded-md border border-[#d6d9df] px-2 text-right text-xs tabular-nums"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] text-[#4c5870]">حد سطح طلایی</label>
            <input
              type="number"
              dir="ltr"
              min={1}
              value={cfg.goldThreshold}
              onChange={(e) => updateCfg('goldThreshold', Math.max(1, Number(e.target.value) || 1))}
              className="h-9 w-full rounded-md border border-[#d6d9df] px-2 text-right text-xs tabular-nums"
            />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-xs text-[#4c5870]">متن راهنمای امتیازدهی</label>
          <input
            type="text"
            value={cfg.autoAssignNote}
            onChange={(e) => updateCfg('autoAssignNote', e.target.value)}
            className="h-9 w-full rounded-md border border-[#d6d9df] px-3 text-xs"
          />
        </div>
      </div>

      {/* Support Text */}
      <div className="space-y-2.5 border-t border-[#e2e6ef] pt-4">
        <h3 className="text-sm font-bold text-[#071836]">متن‌های پشتیبانی داخل حساب کاربری</h3>
        <input
          type="text"
          value={cfg.supportHours}
          onChange={(e) => updateCfg('supportHours', e.target.value)}
          placeholder="ساعات پاسخگویی"
          className="h-9 w-full rounded-md border border-[#d6d9df] px-3 text-xs"
        />
        <input
          type="text"
          value={cfg.supportNote}
          onChange={(e) => updateCfg('supportNote', e.target.value)}
          placeholder="توضیح راهنمای ارسال پیام"
          className="h-9 w-full rounded-md border border-[#d6d9df] px-3 text-xs"
        />
      </div>

      {/* Coupons Management */}
      <div className="space-y-3 border-t border-[#e2e6ef] pt-4">
        <h3 className="text-sm font-bold text-[#071836]">مدیریت کدهای تخفیف (قابل استفاده در سبد خرید)</h3>
        <div className="space-y-2 rounded-lg border border-[#e2e6ef] bg-[#f7f9fc] p-3">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <input
              type="text"
              dir="ltr"
              value={newCode}
              onChange={(e) => setNewCode(e.target.value)}
              placeholder="کد مثلاً OFF20"
              className="h-9 rounded-md border border-[#d6d9df] bg-white px-2.5 text-left text-xs uppercase"
            />
            <select
              value={newType}
              onChange={(e) => setNewType(e.target.value as CouponType)}
              className="h-9 rounded-md border border-[#d6d9df] bg-white px-2 text-xs"
            >
              <option value="percent">درصدی (٪)</option>
              <option value="fixed">مبلغ ثابت (تومان)</option>
            </select>
            <input
              type="number"
              dir="ltr"
              value={newValue}
              onChange={(e) => setNewValue(e.target.value)}
              placeholder="مقدار"
              className="h-9 rounded-md border border-[#d6d9df] bg-white px-2 text-right text-xs tabular-nums"
            />
            <input
              type="number"
              dir="ltr"
              value={newMinOrder}
              onChange={(e) => setNewMinOrder(e.target.value)}
              placeholder="حداقل خرید"
              className="h-9 rounded-md border border-[#d6d9df] bg-white px-2 text-right text-xs tabular-nums"
            />
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="توضیح کد تخفیف..."
              className="h-9 flex-1 rounded-md border border-[#d6d9df] bg-white px-2.5 text-xs"
            />
            <button
              type="button"
              onClick={handleAddCoupon}
              className="inline-flex h-9 items-center gap-1 rounded-md bg-[var(--color-accent)] px-3.5 text-xs font-semibold text-white whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>افزودن کد</span>
            </button>
          </div>
        </div>

        <ul className="space-y-2">
          {coupons.map((cp) => (
            <li
              key={cp.id}
              className="flex items-center justify-between gap-3 rounded-lg border border-[#e2e6ef] bg-white px-3 py-2.5 text-xs"
            >
              <div className="min-w-0">
                <p className="font-bold text-[#071836]">
                  <span dir="ltr">{cp.code}</span> ·{' '}
                  {cp.type === 'percent' ? `${toFaDigits(cp.value)}٪` : formatToman(cp.value)}
                  {!cp.active ? ' (غیرفعال)' : ''}
                </p>
                <p className="truncate text-[11px] text-[#4c5870]">{cp.description}</p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    onChangeCoupons(
                      coupons.map((c) => (c.id === cp.id ? { ...c, active: !c.active } : c)),
                    )
                  }
                  className="rounded border border-[#d6d9df] px-2 py-1 text-[11px] font-medium"
                >
                  {cp.active ? 'غیرفعال‌سازی' : 'فعال‌سازی'}
                </button>
                <button
                  type="button"
                  aria-label={`حذف ${cp.code}`}
                  onClick={() => onChangeCoupons(coupons.filter((c) => c.id !== cp.id))}
                  className="p-1 text-[#748096] hover:text-[#ef394e]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Shortcut to Dedicated Support & Messengers Tab */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e2e6ef] bg-[#f7f9fc] p-4">
        <div className="space-y-0.5">
          <h3 className="text-sm font-bold text-[#071836]">
            تیکت‌ها و پیام‌رسان‌ها ({toFaDigits(messages.length)})
          </h3>
          <p className="text-xs text-[#4c5870]">
            شماره تلگرام، واتساپ، روبیکا و پاسخ به تیکت‌های مشتریان در تب «تیکت و پشتیبانی» مدیریت می‌شود.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenSupportTab}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--color-accent)] px-4 text-xs font-semibold text-white whitespace-nowrap hover:opacity-90"
        >
          <Headphones className="h-4 w-4" />
          <span>رفتن به تیکت و پشتیبانی</span>
        </button>
      </div>
    </div>
  );
}
