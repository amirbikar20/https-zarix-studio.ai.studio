import { FormEvent, useState } from 'react';
import {
  CheckCircle2,
  CreditCard,
  KeyRound,
  Lock,
  MessageSquare,
  ShieldCheck,
  Stamp,
} from 'lucide-react';
import {
  AdminSecurityConfig,
  PaymentGatewayProvider,
  SmsGatewayProvider,
  StoreSettings,
} from '../types/store';
import { OWNER_ADMIN_EMAIL } from '../lib/firebase';
import {
  generateSaltHex,
  hashAdminPasscode,
  safeExternalUrl,
  timingSafeEqualHex,
} from '../utils/security';

interface IntegrationsSecurityTabProps {
  settings: StoreSettings;
  adminSecurity: AdminSecurityConfig;
  securitySaving: boolean;
  onChangeSettings: (next: StoreSettings) => void;
  onSaveAdminSecurity: (next: AdminSecurityConfig) => Promise<void>;
  onLockNow: () => void;
  onNotify: (msg: string) => void;
}

const PAYMENT_PROVIDERS: { id: PaymentGatewayProvider; label: string; envHint: string }[] = [
  { id: 'zarinpal', label: 'زرین‌پال (ZarinPal)', envHint: 'ZARINPAL_MERCHANT_ID' },
  { id: 'zibal', label: 'زیبال (Zibal)', envHint: 'ZIBAL_MERCHANT_ID' },
  { id: 'idpay', label: 'آیدی‌پی (IDPay)', envHint: 'IDPAY_API_KEY' },
  { id: 'custom', label: 'درگاه اختصاصی / بانکی', envHint: 'PAYMENT_API_KEY' },
];

const SMS_PROVIDERS: { id: SmsGatewayProvider; label: string; envHint: string }[] = [
  { id: 'kavenegar', label: 'کاوه‌نگار (Kavenegar)', envHint: 'KAVENEGAR_API_KEY' },
  { id: 'melipayamak', label: 'ملی‌پیامک (Melipayamak)', envHint: 'MELIPAYAMAK_API_KEY' },
  { id: 'ippanel', label: 'آی‌پی‌پنل (IPPanel)', envHint: 'IPPANEL_API_KEY' },
  { id: 'farazsms', label: 'فراز اس‌ام‌اس (FarazSMS)', envHint: 'FARAZSMS_API_KEY' },
  { id: 'custom', label: 'سامانه اختصاصی', envHint: 'SMS_API_KEY' },
];

const AUTO_LOCK_OPTIONS = [
  { value: 0, label: 'خاموش (فقط با دکمه قفل یا بستن صفحه)' },
  { value: 5, label: 'پس از ۵ دقیقه عدم فعالیت' },
  { value: 15, label: 'پس از ۱۵ دقیقه عدم فعالیت' },
  { value: 30, label: 'پس از ۳۰ دقیقه عدم فعالیت' },
  { value: 60, label: 'پس از ۶۰ دقیقه عدم فعالیت' },
];

export function IntegrationsSecurityTab({
  settings,
  adminSecurity,
  securitySaving,
  onChangeSettings,
  onSaveAdminSecurity,
  onLockNow,
  onNotify,
}: IntegrationsSecurityTabProps) {
  const { payment, sms, trustBadges } = settings.integrations;

  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [autoLock, setAutoLock] = useState<number>(adminSecurity.autoLockMinutes || 15);
  const [pinError, setPinError] = useState('');

  const updatePayment = (patch: Partial<typeof payment>) => {
    onChangeSettings({
      ...settings,
      integrations: {
        ...settings.integrations,
        payment: { ...payment, ...patch },
      },
    });
  };

  const updateSms = (patch: Partial<typeof sms>) => {
    onChangeSettings({
      ...settings,
      integrations: {
        ...settings.integrations,
        sms: { ...sms, ...patch },
      },
    });
  };

  const updateTrustBadges = (patch: Partial<typeof trustBadges>) => {
    onChangeSettings({
      ...settings,
      integrations: {
        ...settings.integrations,
        trustBadges: { ...trustBadges, ...patch },
      },
    });
  };

  const handleSavePin = async (e: FormEvent) => {
    e.preventDefault();
    setPinError('');

    if (adminSecurity.pinEnabled && adminSecurity.pinHash) {
      if (!currentPin) {
        setPinError('برای تغییر رمز، ابتدا رمز فعلی را وارد کنید.');
        return;
      }
      const checkHash = await hashAdminPasscode(currentPin, adminSecurity.pinSalt);
      if (!timingSafeEqualHex(checkHash, adminSecurity.pinHash)) {
        setPinError('رمز فعلی اشتباه است.');
        return;
      }
    }

    if (newPin.length < 6) {
      setPinError('رمز دوم مدیریت باید حداقل ۶ کاراکتر باشد.');
      return;
    }
    if (newPin !== confirmPin) {
      setPinError('رمز جدید و تکرار آن یکسان نیستند.');
      return;
    }

    const salt = generateSaltHex(16);
    const hash = await hashAdminPasscode(newPin, salt);
    await onSaveAdminSecurity({
      pinEnabled: true,
      pinSalt: salt,
      pinHash: hash,
      autoLockMinutes: autoLock,
    });
    setCurrentPin('');
    setNewPin('');
    setConfirmPin('');
    onNotify('رمز دوم امنیتی مدیریت ذخیره و فعال شد');
  };

  const handleUpdateAutoLock = async (minutes: number) => {
    setAutoLock(minutes);
    if (!adminSecurity.pinEnabled) return;
    await onSaveAdminSecurity({
      ...adminSecurity,
      autoLockMinutes: minutes,
    });
    onNotify('زمان قفل خودکار پنل به‌روزرسانی شد');
  };

  const handleDisablePin = async () => {
    setPinError('');
    if (!adminSecurity.pinEnabled) return;
    if (!currentPin) {
      setPinError('برای غیرفعال‌کردن رمز دوم، رمز فعلی را در کادر بالا وارد کنید.');
      return;
    }
    const checkHash = await hashAdminPasscode(currentPin, adminSecurity.pinSalt);
    if (!timingSafeEqualHex(checkHash, adminSecurity.pinHash)) {
      setPinError('رمز فعلی اشتباه است.');
      return;
    }
    await onSaveAdminSecurity({
      pinEnabled: false,
      pinSalt: '',
      pinHash: '',
      autoLockMinutes: autoLock,
    });
    setCurrentPin('');
    onNotify('قفل رمز دوم غیرفعال شد (ورود گوگل همچنان الزامی است)');
  };

  const safeEnamadImg = safeExternalUrl(trustBadges.enamadImageUrl);
  const safeSamandehiImg = safeExternalUrl(trustBadges.samandehiImageUrl);

  return (
    <div className="space-y-6">
      {/* 1. Admin Security Section */}
      <section className="space-y-4 rounded-xl border border-[#e2e6ef] bg-[#f7f9fc] p-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-[var(--color-accent)]" />
            <div>
              <h3 className="text-sm font-bold text-[#071836]">امنیت اختصاصی مدیریت و رمز دوم</h3>
              <p className="text-[11px] text-[#4c5870]">
                لایه محافظتی اضافه روی ورود گوگل مالک فروشگاه (ذخیره به‌صورت هش رمزنگاری‌شده)
              </p>
            </div>
          </div>
          {adminSecurity.pinEnabled && (
            <button
              type="button"
              onClick={onLockNow}
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#d6d9df] bg-white px-2.5 text-[11px] font-semibold text-[#071836] hover:border-[var(--color-accent)]"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>قفل فوری پنل</span>
            </button>
          )}
        </div>

        <ul className="space-y-1.5 rounded-lg border border-[#e2e6ef] bg-white p-3 text-[11px] text-[#4c5870]">
          <li className="flex items-center gap-2">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#059669]" />
            <span>
              حساب انحصاری سرور:{' '}
              <strong dir="ltr" className="text-[#071836]">
                {OWNER_ADMIN_EMAIL}
              </strong>
            </span>
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#059669]" />
            <span>قواعد امنیتی دیتابیس فعال است — فقط مالک فروشگاه امکان ویرایش دارد.</span>
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle2
              className={`h-3.5 w-3.5 shrink-0 ${adminSecurity.pinEnabled ? 'text-[#059669]' : 'text-[#9ca3af]'}`}
            />
            <span>
              رمز قفل دوم پنل:{' '}
              <strong className="text-[#071836]">
                {adminSecurity.pinEnabled ? 'فعال (محافظت‌شده با محدودیت تلاش)' : 'هنوز تنظیم نشده'}
              </strong>
            </span>
          </li>
        </ul>

        <form onSubmit={(e) => void handleSavePin(e)} className="space-y-3 rounded-lg border border-[#e2e6ef] bg-white p-3.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#071836]">
            <KeyRound className="h-4 w-4 text-[var(--color-accent)]" />
            <span>{adminSecurity.pinEnabled ? 'تغییر یا مدیریت رمز دوم پنل' : 'تنظیم رمز دوم اختصاصی پنل'}</span>
          </div>

          {adminSecurity.pinEnabled && (
            <div>
              <label className="mb-1 block text-[11px] font-medium text-[#4c5870]">رمز دوم فعلی</label>
              <input
                type="password"
                dir="ltr"
                value={currentPin}
                onChange={(e) => setCurrentPin(e.target.value)}
                autoComplete="current-password"
                placeholder="رمز فعلی را وارد کنید"
                className="h-9 w-full rounded-lg border border-[#d6d9df] px-3 text-left text-xs"
              />
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] font-medium text-[#4c5870]">
                {adminSecurity.pinEnabled ? 'رمز دوم جدید (حداقل ۶ کاراکتر)' : 'رمز دوم جدید (حداقل ۶ کاراکتر)'}
              </label>
              <input
                type="password"
                dir="ltr"
                value={newPin}
                onChange={(e) => setNewPin(e.target.value)}
                autoComplete="new-password"
                placeholder="مثلاً ترکیب حروف و عدد"
                className="h-9 w-full rounded-lg border border-[#d6d9df] px-3 text-left text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium text-[#4c5870]">تکرار رمز جدید</label>
              <input
                type="password"
                dir="ltr"
                value={confirmPin}
                onChange={(e) => setConfirmPin(e.target.value)}
                autoComplete="new-password"
                placeholder="تکرار رمز"
                className="h-9 w-full rounded-lg border border-[#d6d9df] px-3 text-left text-xs"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-medium text-[#4c5870]">قفل خودکار پنل</label>
            <select
              value={autoLock}
              onChange={(e) => void handleUpdateAutoLock(Number(e.target.value))}
              className="h-9 w-full rounded-lg border border-[#d6d9df] bg-white px-2.5 text-xs text-[#071836]"
            >
              {AUTO_LOCK_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {pinError && (
            <p className="rounded-md bg-[#fef2f2] px-3 py-2 text-[11px] font-medium text-[#991b1b]">
              {pinError}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            {adminSecurity.pinEnabled ? (
              <button
                type="button"
                disabled={securitySaving}
                onClick={() => void handleDisablePin()}
                className="h-9 rounded-lg border border-[#fecaca] bg-[#fef2f2] px-3 text-xs font-semibold text-[#991b1b] hover:opacity-90 disabled:opacity-50"
              >
                غیرفعال‌سازی رمز دوم
              </button>
            ) : (
              <span className="text-[11px] text-[#748096]">
                پیشنهاد: تأیید دومرحله‌ای جیمیل خود را نیز فعال کنید.
              </span>
            )}
            <button
              type="submit"
              disabled={securitySaving}
              className="h-9 rounded-lg bg-[var(--color-accent)] px-4 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50"
            >
              {securitySaving
                ? 'در حال ذخیره...'
                : adminSecurity.pinEnabled
                  ? 'ذخیره رمز جدید'
                  : 'فعال‌سازی رمز دوم'}
            </button>
          </div>
        </form>
      </section>

      {/* 2. Payment Gateway Section */}
      <section className="space-y-3.5 rounded-xl border border-[#e2e6ef] bg-white p-4">
        <div className="flex items-center gap-2">
          <CreditCard className="h-5 w-5 text-[var(--color-accent)]" />
          <div>
            <h3 className="text-sm font-bold text-[#071836]">درگاه پرداخت اینترنتی</h3>
            <p className="text-[11px] text-[#4c5870]">
              تنظیمات آماده برای فعال‌سازی درگاه پرداخت در آینده — بدون ذخیره کلیدهای محرمانه در مرورگر
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-[#e2e6ef] bg-[#f7f9fc] px-3 py-2.5 text-xs font-medium text-[#071836]">
            <input
              type="checkbox"
              checked={payment.codEnabled}
              onChange={(e) => updatePayment({ codEnabled: e.target.checked })}
              className="h-4 w-4 accent-[var(--color-accent)]"
            />
            <span>پرداخت در محل فعال باشد</span>
          </label>
          <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-[#e2e6ef] bg-[#f7f9fc] px-3 py-2.5 text-xs font-medium text-[#071836]">
            <input
              type="checkbox"
              checked={payment.onlinePaymentEnabled}
              onChange={(e) => updatePayment({ onlinePaymentEnabled: e.target.checked })}
              className="h-4 w-4 accent-[var(--color-accent)]"
            />
            <span>گزینه پرداخت اینترنتی نمایش داده شود</span>
          </label>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-[11px] font-medium text-[#4c5870]">ارائه‌دهنده درگاه</label>
            <select
              value={payment.provider}
              onChange={(e) => {
                const nextProvider = e.target.value as PaymentGatewayProvider;
                const found = PAYMENT_PROVIDERS.find((p) => p.id === nextProvider);
                updatePayment({
                  provider: nextProvider,
                  envKeyHint: found?.envHint || 'PAYMENT_API_KEY',
                });
              }}
              className="h-9 w-full rounded-lg border border-[#d6d9df] bg-white px-2.5 text-xs text-[#071836]"
            >
              {PAYMENT_PROVIDERS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-medium text-[#4c5870]">نام پذیرنده / برچسب داخلی</label>
            <input
              type="text"
              value={payment.merchantLabel}
              onChange={(e) => updatePayment({ merchantLabel: e.target.value })}
              placeholder="مثلاً: فروشگاه ZARIX"
              className="h-9 w-full rounded-lg border border-[#d6d9df] px-3 text-xs"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-[11px] font-medium text-[#4c5870]">مسیر بازگشت (Callback URL)</label>
            <input
              type="text"
              dir="ltr"
              value={payment.callbackPath}
              onChange={(e) => updatePayment({ callbackPath: e.target.value })}
              className="h-9 w-full rounded-lg border border-[#d6d9df] px-3 text-left text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-medium text-[#4c5870]">
              نام متغیر محرمانه روی سرور (کلید واقعی اینجاست نه اینجا)
            </label>
            <input
              type="text"
              dir="ltr"
              value={payment.envKeyHint}
              onChange={(e) => updatePayment({ envKeyHint: e.target.value })}
              className="h-9 w-full rounded-lg border border-[#d6d9df] bg-[#f7f9fc] px-3 text-left text-xs font-mono"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-4 text-xs text-[#4c5870]">
          <label className="flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={payment.sandbox}
              onChange={(e) => updatePayment({ sandbox: e.target.checked })}
              className="h-4 w-4 accent-[var(--color-accent)]"
            />
            <span>حالت آزمایشی (Sandbox)</span>
          </label>
          <label className="flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={payment.onlineGatewayReady}
              onChange={(e) => updatePayment({ onlineGatewayReady: e.target.checked })}
              className="h-4 w-4 accent-[var(--color-accent)]"
            />
            <span>درگاه واقعی روی سرور متصل و فعال شده است</span>
          </label>
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-medium text-[#4c5870]">
            پیام راهنمای مشتری در زمان انتخاب پرداخت اینترنتی (پیش از فعال‌سازی درگاه)
          </label>
          <textarea
            rows={2}
            value={payment.onlinePaymentNotice}
            onChange={(e) => updatePayment({ onlinePaymentNotice: e.target.value })}
            className="w-full rounded-lg border border-[#d6d9df] px-3 py-2 text-xs leading-relaxed"
          />
        </div>

        <p className="rounded-lg border border-[#fde68a] bg-[#fffbeb] px-3 py-2 text-[11px] leading-relaxed text-[#92400e]">
          نکته امنیتی: کد مرچنت (Merchant ID) یا کلید API درگاه را هیچ‌وقت در این بخش عمومی ننویسید؛ فقط هنگام راه‌اندازی سرور، مقدار واقعی را در متغیر محیطی{' '}
          <code dir="ltr" className="font-semibold">
            {payment.envKeyHint || 'PAYMENT_API_KEY'}
          </code>{' '}
          قرار دهید.
        </p>
      </section>

      {/* 3. SMS Gateway Section */}
      <section className="space-y-3.5 rounded-xl border border-[#e2e6ef] bg-white p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-[var(--color-accent)]" />
            <div>
              <h3 className="text-sm font-bold text-[#071836]">سامانه پیامکی (SMS)</h3>
              <p className="text-[11px] text-[#4c5870]">
                آماده‌سازی اطلاع‌رسانی سفارش، پاسخ تیکت و کد تأیید پیامکی برای آینده
              </p>
            </div>
          </div>
          <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#071836]">
            <input
              type="checkbox"
              checked={sms.enabled}
              onChange={(e) => updateSms({ enabled: e.target.checked })}
              className="h-4 w-4 accent-[var(--color-accent)]"
            />
            <span>فعال</span>
          </label>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-[11px] font-medium text-[#4c5870]">سرویس‌دهنده</label>
            <select
              value={sms.provider}
              onChange={(e) => {
                const nextProvider = e.target.value as SmsGatewayProvider;
                const found = SMS_PROVIDERS.find((p) => p.id === nextProvider);
                updateSms({
                  provider: nextProvider,
                  envKeyHint: found?.envHint || 'SMS_API_KEY',
                });
              }}
              className="h-9 w-full rounded-lg border border-[#d6d9df] bg-white px-2.5 text-xs text-[#071836]"
            >
              {SMS_PROVIDERS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-medium text-[#4c5870]">شماره خط ارسال‌کننده</label>
            <input
              type="text"
              dir="ltr"
              value={sms.senderNumber}
              onChange={(e) => updateSms({ senderNumber: e.target.value })}
              placeholder="10008663"
              className="h-9 w-full rounded-lg border border-[#d6d9df] px-3 text-left text-xs tabular-nums"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-medium text-[#4c5870]">نام متغیر کلید سرور</label>
            <input
              type="text"
              dir="ltr"
              value={sms.envKeyHint}
              onChange={(e) => updateSms({ envKeyHint: e.target.value })}
              className="h-9 w-full rounded-lg border border-[#d6d9df] bg-[#f7f9fc] px-3 text-left text-xs font-mono"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <label className="flex cursor-pointer items-center gap-2 text-xs text-[#4c5870]">
            <input
              type="checkbox"
              checked={sms.notifyOnOrder}
              onChange={(e) => updateSms({ notifyOnOrder: e.target.checked })}
              className="h-4 w-4 accent-[var(--color-accent)]"
            />
            <span>پیامک ثبت سفارش جدید</span>
          </label>
          <label className="flex cursor-pointer items-center gap-2 text-xs text-[#4c5870]">
            <input
              type="checkbox"
              checked={sms.notifyOnOrderStatus}
              onChange={(e) => updateSms({ notifyOnOrderStatus: e.target.checked })}
              className="h-4 w-4 accent-[var(--color-accent)]"
            />
            <span>پیامک تغییر وضعیت ارسال</span>
          </label>
          <label className="flex cursor-pointer items-center gap-2 text-xs text-[#4c5870]">
            <input
              type="checkbox"
              checked={sms.notifyOnTicketReply}
              onChange={(e) => updateSms({ notifyOnTicketReply: e.target.checked })}
              className="h-4 w-4 accent-[var(--color-accent)]"
            />
            <span>پیامک پاسخ به تیکت پشتیبانی</span>
          </label>
          <label className="flex cursor-pointer items-center gap-2 text-xs text-[#4c5870]">
            <input
              type="checkbox"
              checked={sms.otpEnabled}
              onChange={(e) => updateSms({ otpEnabled: e.target.checked })}
              className="h-4 w-4 accent-[var(--color-accent)]"
            />
            <span>ورود با کد یکبار مصرف (OTP)</span>
          </label>
        </div>
      </section>

      {/* 4. Enamad & Samandehi Trust Badges */}
      <section className="space-y-4 rounded-xl border border-[#e2e6ef] bg-white p-4">
        <div className="flex items-center gap-2">
          <Stamp className="h-5 w-5 text-[var(--color-accent)]" />
          <div>
            <h3 className="text-sm font-bold text-[#071836]">نماد اعتماد الکترونیکی (اینماد و ساماندهی)</h3>
            <p className="text-[11px] text-[#4c5870]">
              پس از دریافت نماد از سایت رسمی، آدرس تصویر و لینک تأیید را اینجا قرار دهید تا در فوتر سایت نمایش داده شود.
            </p>
          </div>
        </div>

        {/* Enamad */}
        <div className="space-y-3 rounded-lg border border-[#e2e6ef] bg-[#f7f9fc] p-3.5">
          <label className="flex cursor-pointer items-center justify-between text-xs font-bold text-[#071836]">
            <span>نمایش نماد اینماد در فوتر</span>
            <input
              type="checkbox"
              checked={trustBadges.enamadEnabled}
              onChange={(e) => updateTrustBadges({ enamadEnabled: e.target.checked })}
              className="h-4 w-4 accent-[var(--color-accent)]"
            />
          </label>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] text-[#4c5870]">لینک تأیید رسمی اینماد (https://...)</label>
              <input
                type="url"
                dir="ltr"
                value={trustBadges.enamadVerifyUrl}
                onChange={(e) => updateTrustBadges({ enamadVerifyUrl: e.target.value })}
                placeholder="https://trustseal.enamad.ir/?id=..."
                className="h-9 w-full rounded-lg border border-[#d6d9df] bg-white px-3 text-left text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-[#4c5870]">آدرس تصویر نشان اینماد (https://...)</label>
              <input
                type="url"
                dir="ltr"
                value={trustBadges.enamadImageUrl}
                onChange={(e) => updateTrustBadges({ enamadImageUrl: e.target.value })}
                placeholder="https://trustseal.enamad.ir/logo.aspx?id=..."
                className="h-9 w-full rounded-lg border border-[#d6d9df] bg-white px-3 text-left text-xs"
              />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex-1">
              <label className="mb-1 block text-[11px] text-[#4c5870]">عنوان جایگزین / کد نمایشی</label>
              <input
                type="text"
                value={trustBadges.enamadCodeLabel}
                onChange={(e) => updateTrustBadges({ enamadCodeLabel: e.target.value })}
                className="h-9 w-full rounded-lg border border-[#d6d9df] bg-white px-3 text-xs"
              />
            </div>
            {safeEnamadImg && (
              <img
                src={safeEnamadImg}
                alt={trustBadges.enamadCodeLabel}
                className="h-14 w-14 rounded-lg border border-[#d6d9df] bg-white object-contain p-1"
              />
            )}
          </div>
        </div>

        {/* Samandehi */}
        <div className="space-y-3 rounded-lg border border-[#e2e6ef] bg-[#f7f9fc] p-3.5">
          <label className="flex cursor-pointer items-center justify-between text-xs font-bold text-[#071836]">
            <span>نمایش نشان ساماندهی در فوتر</span>
            <input
              type="checkbox"
              checked={trustBadges.samandehiEnabled}
              onChange={(e) => updateTrustBadges({ samandehiEnabled: e.target.checked })}
              className="h-4 w-4 accent-[var(--color-accent)]"
            />
          </label>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] text-[#4c5870]">لینک تأیید رسمی ساماندهی (https://...)</label>
              <input
                type="url"
                dir="ltr"
                value={trustBadges.samandehiVerifyUrl}
                onChange={(e) => updateTrustBadges({ samandehiVerifyUrl: e.target.value })}
                placeholder="https://logo.samandehi.ir/Verify.aspx?id=..."
                className="h-9 w-full rounded-lg border border-[#d6d9df] bg-white px-3 text-left text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-[#4c5870]">آدرس تصویر نشان ساماندهی (https://...)</label>
              <input
                type="url"
                dir="ltr"
                value={trustBadges.samandehiImageUrl}
                onChange={(e) => updateTrustBadges({ samandehiImageUrl: e.target.value })}
                placeholder="https://logo.samandehi.ir/logo.aspx?id=..."
                className="h-9 w-full rounded-lg border border-[#d6d9df] bg-white px-3 text-left text-xs"
              />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex-1">
              <label className="mb-1 block text-[11px] text-[#4c5870]">عنوان جایگزین / کد نمایشی</label>
              <input
                type="text"
                value={trustBadges.samandehiCodeLabel}
                onChange={(e) => updateTrustBadges({ samandehiCodeLabel: e.target.value })}
                className="h-9 w-full rounded-lg border border-[#d6d9df] bg-white px-3 text-xs"
              />
            </div>
            {safeSamandehiImg && (
              <img
                src={safeSamandehiImg}
                alt={trustBadges.samandehiCodeLabel}
                className="h-14 w-14 rounded-lg border border-[#d6d9df] bg-white object-contain p-1"
              />
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
