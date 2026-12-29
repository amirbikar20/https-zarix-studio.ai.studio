import { FormEvent, useEffect, useState } from 'react';
import {
  Award,
  Check,
  Copy,
  Heart,
  LogOut,
  MapPin,
  MessageSquare,
  Package,
  Pencil,
  Plus,
  ShoppingCart,
  Tag,
  Trash2,
  User,
  X,
} from 'lucide-react';
import {
  CustomerProfile,
  DiscountCoupon,
  Order,
  Product,
  SavedAddress,
  StoreSettings,
  SupportMessage,
} from '../types/store';
import { formatToman, toFaDigits } from '../data/initialData';
import {
  TICKET_STATUS_LABELS,
  TICKET_STATUS_STYLES,
  buildRubikaUrl,
  buildTelegramUrl,
  buildWhatsAppUrl,
  getTicketStatus,
} from '../utils/supportLinks';
import { RubikaIcon, TelegramIcon, WhatsAppIcon } from './MessengerIcons';
import { ProductImage } from './ProductImage';
import { isValidUsername, normalizeUsername } from '../utils/security';

interface CustomerAccountDrawerProps {
  open: boolean;
  customer: CustomerProfile | null;
  orders: Order[];
  products: Product[];
  wishlist: string[];
  coupons: DiscountCoupon[];
  tickets: SupportMessage[];
  settings: StoreSettings;
  editMode: boolean;
  isAdmin?: boolean;
  authLoading?: boolean;
  emailVerified?: boolean;
  authError?: string;
  onClose: () => void;
  onOpenAdminAccountTab: () => void;
  onOpenSupportDrawer: (initialTab?: 'new' | 'tickets') => void;
  onGoogleSignIn: () => void;
  onEmailSignUp: (email: string, password: string, fullName: string, username: string) => Promise<void>;
  onEmailSignIn: (email: string, password: string) => Promise<void>;
  onResendVerification?: () => Promise<void>;
  onLogin: (fullName: string, phone: string, email: string) => void;
  onLogout: () => void;
  onUpdateProfile: (next: CustomerProfile) => void;
  onToggleWishlist: (productId: string) => void;
  onQuickAddProduct: (product: Product) => void;
  onSelectProduct: (product: Product) => void;
  onSubmitSupportMessage: (msg: Omit<SupportMessage, 'id' | 'createdAt' | 'resolved'>) => void;
  onNotify: (msg: string) => void;
}

type AccountTab = 'profile' | 'orders' | 'addresses' | 'wishlist' | 'coupons' | 'support';

export function CustomerAccountDrawer({
  open,
  customer,
  orders,
  products,
  wishlist,
  coupons,
  tickets,
  settings,
  editMode,
  isAdmin,
  authLoading,
  emailVerified = true,
  authError = '',
  onClose,
  onOpenAdminAccountTab,
  onOpenSupportDrawer,
  onGoogleSignIn,
  onEmailSignUp,
  onEmailSignIn,
  onResendVerification,
  onLogin,
  onLogout,
  onUpdateProfile,
  onToggleWishlist,
  onQuickAddProduct,
  onSelectProduct,
  onSubmitSupportMessage,
  onNotify,
}: CustomerAccountDrawerProps) {
  const cfg = settings.account;

  const [tab, setTab] = useState<AccountTab>('profile');
  const [authMode, setAuthMode] = useState<'google' | 'signup' | 'signin'>('google');
  const [loginName, setLoginName] = useState('');
  const [loginUsername, setLoginUsername] = useState('');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Profile edit state
  const [profileName, setProfileName] = useState('');
  const [profileUsername, setProfileUsername] = useState('');
  const [profilePhone, setProfilePhone] = useState('');
  const [profileEmail, setProfileEmail] = useState('');
  const [profileBirth, setProfileBirth] = useState('');

  // Address form state
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [addrTitle, setAddrTitle] = useState('خانه');
  const [addrFullName, setAddrFullName] = useState('');
  const [addrPhone, setAddrPhone] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrLine, setAddrLine] = useState('');
  const [addrPostal, setAddrPostal] = useState('');

  // Support message form state
  const [msgSubject, setMsgSubject] = useState('');
  const [msgBody, setMsgBody] = useState('');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  useEffect(() => {
    if (customer) {
      setProfileName(customer.fullName);
      setProfileUsername(customer.username ?? '');
      setProfilePhone(customer.phone);
      setProfileEmail(customer.email);
      setProfileBirth(customer.birthDate ?? '');
      setAddrFullName(customer.fullName);
      setAddrPhone(customer.phone);
    }
  }, [customer, open]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  void onLogin;

  const handleEmailAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError('');
    const email = loginEmail.trim();
    if (!email || !email.includes('@')) {
      setLoginError('لطفاً یک ایمیل معتبر وارد کنید.');
      return;
    }
    if (loginPassword.length < 6) {
      setLoginError('رمز عبور باید حداقل ۶ کاراکتر باشد.');
      return;
    }
    if (authMode === 'signup') {
      const cleanedUser = normalizeUsername(loginUsername);
      if (cleanedUser && !isValidUsername(cleanedUser)) {
        setLoginError('نام کاربری باید بین ۳ تا ۳۰ کاراکتر انگلیسی، عدد یا . _ - باشد.');
        return;
      }
      await onEmailSignUp(email, loginPassword, loginName.trim(), cleanedUser);
    } else {
      await onEmailSignIn(email, loginPassword);
    }
    setLoginPassword('');
  };

  const handleSaveProfile = (e: FormEvent) => {
    e.preventDefault();
    if (!customer) return;
    const cleanedUser = normalizeUsername(profileUsername);
    if (cleanedUser && !isValidUsername(cleanedUser)) {
      onNotify('نام کاربری نامعتبر است (۳ تا ۳۰ کاراکتر انگلیسی یا عدد)');
      return;
    }
    onUpdateProfile({
      ...customer,
      username: cleanedUser,
      fullName: profileName.trim() || customer.fullName,
      phone: profilePhone.trim() || customer.phone,
      email: profileEmail.trim(),
      birthDate: profileBirth.trim(),
    });
    onNotify('اطلاعات حساب کاربری ذخیره شد');
  };

  const handleAddAddress = (e: FormEvent) => {
    e.preventDefault();
    if (!customer || !addrCity.trim() || !addrLine.trim()) return;
    const newAddress: SavedAddress = {
      id: `addr-${Date.now()}`,
      title: addrTitle.trim() || 'نشانی جدید',
      fullName: addrFullName.trim() || customer.fullName,
      phone: addrPhone.trim() || customer.phone,
      city: addrCity.trim(),
      address: addrLine.trim(),
      postalCode: addrPostal.trim(),
      isDefault: customer.addresses.length === 0,
    };
    onUpdateProfile({
      ...customer,
      addresses: [...customer.addresses, newAddress],
    });
    setShowAddrForm(false);
    setAddrCity('');
    setAddrLine('');
    setAddrPostal('');
    onNotify('نشانی جدید اضافه شد');
  };

  const handleSetDefaultAddress = (addrId: string) => {
    if (!customer) return;
    onUpdateProfile({
      ...customer,
      addresses: customer.addresses.map((a) => ({ ...a, isDefault: a.id === addrId })),
    });
    onNotify('نشانی پیش‌فرض به‌روزرسانی شد');
  };

  const handleDeleteAddress = (addrId: string) => {
    if (!customer) return;
    const remaining = customer.addresses.filter((a) => a.id !== addrId);
    if (remaining.length > 0 && !remaining.some((a) => a.isDefault)) {
      remaining[0] = { ...remaining[0], isDefault: true };
    }
    onUpdateProfile({ ...customer, addresses: remaining });
  };

  const handleCopyCoupon = (code: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopiedCode(code);
    onNotify(`کد تخفیف ${code} کپی شد`);
    window.setTimeout(() => setCopiedCode(null), 1600);
  };

  const handleSendSupport = (e: FormEvent) => {
    e.preventDefault();
    if (!msgSubject.trim() || !msgBody.trim()) return;
    onSubmitSupportMessage({
      customerName: customer?.fullName || 'مهمان',
      customerPhone: customer?.phone || '—',
      subject: msgSubject.trim(),
      body: msgBody.trim(),
    });
    setMsgSubject('');
    setMsgBody('');
    onNotify('پیام شما برای پشتیبانی ارسال شد');
  };

  const activeCoupons = coupons.filter((c) => c.active);
  const wishedProducts = products.filter((p) => wishlist.includes(p.id));
  const cleanCustomerPhone = customer ? customer.phone.replace(/[^\d۰-۹]/g, '') : '';
  const customerOrders = customer
    ? orders.filter((o) => {
        if (o.customerId === customer.id || o.customerUid === customer.id) return true;
        if (cleanCustomerPhone.length >= 7) {
          const cleanOrderPhone = o.customer.phone.replace(/[^\d۰-۹]/g, '');
          return cleanOrderPhone === cleanCustomerPhone;
        }
        return false;
      })
    : [];

  const points = customer?.points ?? 0;
  const tierName =
    points >= cfg.goldThreshold
      ? 'طلایی'
      : points >= cfg.silverThreshold
        ? 'نقره‌ای'
        : 'برنزی';
  const nextGoal =
    points >= cfg.goldThreshold
      ? cfg.goldThreshold
      : points >= cfg.silverThreshold
        ? cfg.goldThreshold
        : cfg.silverThreshold;
  const tierPct = Math.min(100, (points / Math.max(1, nextGoal)) * 100);

  const allTabs: { id: AccountTab; label: string; icon: typeof User; visible: boolean }[] = [
    { id: 'profile', label: 'پروفایل', icon: User, visible: true },
    {
      id: 'orders',
      label: `سفارش‌ها (${toFaDigits(customerOrders.length)})`,
      icon: Package,
      visible: cfg.showOrdersTab,
    },
    {
      id: 'addresses',
      label: 'نشانی‌ها',
      icon: MapPin,
      visible: cfg.showAddressesTab,
    },
    {
      id: 'wishlist',
      label: `علاقه‌مندی (${toFaDigits(wishedProducts.length)})`,
      icon: Heart,
      visible: cfg.showWishlistTab,
    },
    {
      id: 'coupons',
      label: `کد تخفیف (${toFaDigits(activeCoupons.length)})`,
      icon: Tag,
      visible: cfg.showCouponsTab,
    },
    {
      id: 'support',
      label: 'پشتیبانی',
      icon: MessageSquare,
      visible: cfg.showSupportTab,
    },
  ];
  const availableTabs = allTabs.filter((t) => t.visible);
  const activeTab: AccountTab = availableTabs.some((t) => t.id === tab) ? tab : 'profile';

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45"
      role="dialog"
      aria-modal="true"
      aria-label={cfg.headerLabel}
      onClick={onClose}
    >
      <aside
        className="flex h-full w-full max-w-lg flex-col bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-[#e2e6ef] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <User className="h-5 w-5 text-[var(--color-accent)]" />
            <h2 className="text-base font-bold text-[#071836]">
              {customer ? customer.fullName : cfg.headerLabel}
            </h2>
          </div>

          <div className="flex items-center gap-1.5">
            {isAdmin && editMode && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenAdminAccountTab();
                }}
                className="inline-flex h-8 items-center gap-1 rounded-md bg-[#071836] px-2.5 text-[11px] font-semibold text-white hover:bg-[var(--color-accent)]"
              >
                <Pencil className="h-3 w-3" />
                <span>ویرایش این بخش</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="بستن حساب کاربری"
              className="flex h-9 w-9 items-center justify-center rounded-md hover:bg-[#f2f4f8]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {!customer ? (
          <div className="flex-1 overflow-y-auto px-6 py-8">
            <div className="space-y-5">
              <div className="space-y-2 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
                  <User className="h-7 w-7 stroke-[1.6]" />
                </div>
                <h3 className="text-lg font-bold text-[#071836]">{cfg.loginTitle}</h3>
                <p className="text-xs leading-relaxed text-[#4c5870]">{cfg.loginSubtitle}</p>
              </div>

              {cfg.showLoyalty && cfg.welcomePoints > 0 && (
                <div className="flex items-center justify-center gap-2 rounded-lg border border-[var(--color-accent)]/20 bg-[var(--color-accent-soft)] px-4 py-2.5 text-xs font-semibold text-[var(--color-accent)]">
                  <Award className="h-4 w-4" />
                  <span>
                    هدیه عضویت: {toFaDigits(cfg.welcomePoints)} امتیاز در {cfg.loyaltyClubName}
                  </span>
                </div>
              )}

              <div className="space-y-3">
                <button
                  type="button"
                  disabled={authLoading}
                  onClick={onGoogleSignIn}
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[var(--color-accent)] text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
                >
                  <User className="h-4 w-4" />
                  <span>{authLoading ? 'در حال اتصال...' : 'ورود سریع با حساب گوگل'}</span>
                </button>

                <div className="flex items-center gap-2 pt-1 text-[11px] text-[#748096]">
                  <span className="h-px flex-1 bg-[#e2e6ef]" />
                  <span>یا به صورت اختیاری با ایمیل و رمز</span>
                  <span className="h-px flex-1 bg-[#e2e6ef]" />
                </div>

                <div className="grid grid-cols-2 gap-1.5 rounded-lg bg-[#f2f4f8] p-1">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('signup');
                      setLoginError('');
                    }}
                    className={`h-8 rounded-md text-xs font-semibold transition-colors ${
                      authMode === 'signup'
                        ? 'bg-white text-[var(--color-accent)] shadow-sm'
                        : 'text-[#4c5870]'
                    }`}
                  >
                    ثبت‌نام جدید
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('signin');
                      setLoginError('');
                    }}
                    className={`h-8 rounded-md text-xs font-semibold transition-colors ${
                      authMode === 'signin'
                        ? 'bg-white text-[var(--color-accent)] shadow-sm'
                        : 'text-[#4c5870]'
                    }`}
                  >
                    ورود با رمز
                  </button>
                </div>

                {(authMode === 'signup' || authMode === 'signin') && (
                  <form onSubmit={(e) => void handleEmailAuthSubmit(e)} className="space-y-2.5">
                    {authMode === 'signup' && (
                      <>
                        <div>
                          <label className="mb-1 block text-[11px] font-medium text-[#4c5870]">
                            نام و نام خانوادگی (اختیاری)
                          </label>
                          <input
                            type="text"
                            value={loginName}
                            onChange={(e) => setLoginName(e.target.value)}
                            placeholder="مثلاً: علی رضایی"
                            className="h-10 w-full rounded-lg border border-[#d6d9df] px-3 text-xs"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-[11px] font-medium text-[#4c5870]">
                            نام کاربری دلخواه (اختیاری)
                          </label>
                          <input
                            type="text"
                            dir="ltr"
                            value={loginUsername}
                            onChange={(e) => setLoginUsername(e.target.value)}
                            placeholder="ali_zarix"
                            className="h-10 w-full rounded-lg border border-[#d6d9df] px-3 text-left text-xs"
                          />
                        </div>
                      </>
                    )}
                    <div>
                      <label className="mb-1 block text-[11px] font-medium text-[#4c5870]">ایمیل</label>
                      <input
                        type="email"
                        dir="ltr"
                        required
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="h-10 w-full rounded-lg border border-[#d6d9df] px-3 text-left text-xs"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-medium text-[#4c5870]">
                        رمز عبور (حداقل ۶ کاراکتر)
                      </label>
                      <input
                        type="password"
                        dir="ltr"
                        required
                        autoComplete={authMode === 'signup' ? 'new-password' : 'current-password'}
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="••••••••"
                        className="h-10 w-full rounded-lg border border-[#d6d9df] px-3 text-left text-xs"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={authLoading}
                      className="h-10 w-full rounded-lg border border-[var(--color-accent)] bg-white text-xs font-semibold text-[var(--color-accent)] hover:bg-[var(--color-accent-soft)] disabled:opacity-60"
                    >
                      {authLoading
                        ? 'در حال انجام...'
                        : authMode === 'signup'
                          ? 'ساخت حساب با نام کاربری و رمز'
                          : 'ورود به حساب کاربری'}
                    </button>
                  </form>
                )}

                <p className="text-center text-[11px] leading-relaxed text-[#748096]">
                  رمز عبور شما هیچ‌وقت به‌صورت خام ذخیره نمی‌شود و امنیت حساب توسط سرویس احراز هویت تضمین می‌شود.
                </p>
              </div>

              {(loginError || authError) && (
                <p className="rounded-md bg-[#fef2f3] px-3 py-2 text-xs font-medium text-[#b91c2c]">
                  {loginError || authError}
                </p>
              )}

              <p className="text-center text-[11px] leading-relaxed text-[#748096]">
                {cfg.termsNote}
              </p>

              {cfg.showCouponsTab && activeCoupons.length > 0 && (
                <div className="space-y-2 border-t border-[#e2e6ef] pt-5">
                  <p className="text-xs font-semibold text-[#071836]">کدهای تخفیف فعال امروز</p>
                  <ul className="space-y-2">
                    {activeCoupons.slice(0, 2).map((cp) => (
                      <li
                        key={cp.id}
                        className="flex items-center justify-between gap-2 rounded-lg border border-dashed border-[var(--color-accent)]/35 bg-[#f7f9fc] px-3 py-2 text-xs"
                      >
                        <div className="min-w-0">
                          <span className="font-bold text-[#071836]" dir="ltr">
                            {cp.code}
                          </span>
                          <p className="truncate text-[11px] text-[#4c5870]">{cp.description}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopyCoupon(cp.code)}
                          className="shrink-0 text-[11px] font-semibold text-[var(--color-accent)]"
                        >
                          {copiedCode === cp.code ? 'کپی شد' : 'کپی'}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        ) : (
          <>
            {/* Navigation Tabs */}
            <div className="flex items-center gap-1 overflow-x-auto border-b border-[#e2e6ef] bg-[#f7f9fc] px-4 py-2 no-scrollbar">
              {availableTabs.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id)}
                    className={`inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                      activeTab === item.id
                        ? 'bg-white text-[var(--color-accent)] shadow-sm'
                        : 'text-[#4c5870] hover:text-[#071836]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-5">
              {activeTab === 'profile' && (
                <div className="space-y-5">
                  {cfg.showLoyalty && (
                    <div className="space-y-3 rounded-xl bg-gradient-to-l from-[#071836] to-[var(--color-accent)] p-4 text-white">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="text-xs text-white/80">{cfg.loyaltyClubName}</p>
                          <p className="mt-1 text-lg font-bold tabular-nums">
                            {toFaDigits(points)} امتیاز
                          </p>
                        </div>
                        <span className="rounded bg-white/15 px-2.5 py-1 text-xs font-semibold">
                          سطح {tierName}
                        </span>
                      </div>
                      <div className="space-y-1.5">
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/20">
                          <div
                            className="h-full bg-white transition-transform duration-300 origin-right"
                            style={{ transform: `scaleX(${tierPct / 100})` }}
                          />
                        </div>
                        <p className="text-[11px] text-white/85">{cfg.autoAssignNote}</p>
                      </div>
                    </div>
                  )}

                  {!emailVerified && (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#fde68a] bg-[#fffbeb] p-3 text-[11px] text-[#92400e]">
                      <span>برای ثبت سفارش و تیکت آنلاین، ابتدا ایمیل خود را تأیید کنید.</span>
                      {onResendVerification && (
                        <button
                          type="button"
                          onClick={() => void onResendVerification()}
                          className="font-bold underline"
                        >
                          ارسال مجدد لینک تأیید
                        </button>
                      )}
                    </div>
                  )}

                  <form onSubmit={handleSaveProfile} className="space-y-3.5">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-medium text-[#4c5870]">
                          نام و نام خانوادگی
                        </label>
                        <input
                          type="text"
                          value={profileName}
                          onChange={(e) => setProfileName(e.target.value)}
                          className="h-10 w-full rounded-lg border border-[#d6d9df] px-3 text-sm"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-[#4c5870]">
                          نام کاربری (اختیاری)
                        </label>
                        <input
                          type="text"
                          dir="ltr"
                          value={profileUsername}
                          onChange={(e) => setProfileUsername(e.target.value)}
                          placeholder="ali_zarix"
                          className="h-10 w-full rounded-lg border border-[#d6d9df] px-3 text-left text-sm"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-medium text-[#4c5870]">
                          شماره موبایل
                        </label>
                        <input
                          type="tel"
                          dir="ltr"
                          value={profilePhone}
                          onChange={(e) => setProfilePhone(e.target.value)}
                          className="h-10 w-full rounded-lg border border-[#d6d9df] px-3 text-right text-sm tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-[#4c5870]">
                          تاریخ تولد (اختیاری)
                        </label>
                        <input
                          type="text"
                          value={profileBirth}
                          onChange={(e) => setProfileBirth(e.target.value)}
                          placeholder="مثلاً: ۱۳۷۸/۰۴/۱۲"
                          className="h-10 w-full rounded-lg border border-[#d6d9df] px-3 text-sm tabular-nums"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-[#4c5870]">ایمیل</label>
                      <input
                        type="email"
                        dir="ltr"
                        value={profileEmail}
                        onChange={(e) => setProfileEmail(e.target.value)}
                        className="h-10 w-full rounded-lg border border-[#d6d9df] px-3 text-left text-sm"
                      />
                    </div>
                    <div className="flex items-center justify-between pt-2">
                      <button
                        type="button"
                        onClick={onLogout}
                        className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#d6d9df] px-3.5 text-xs font-medium text-[#4c5870] hover:text-[#ef394e]"
                      >
                        <LogOut className="h-4 w-4" />
                        <span>خروج از حساب</span>
                      </button>
                      <button
                        type="submit"
                        className="h-10 rounded-lg bg-[var(--color-accent)] px-5 text-xs font-semibold text-white hover:opacity-90"
                      >
                        ذخیره اطلاعات
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {activeTab === 'orders' && (
                <div>
                  {customerOrders.length === 0 ? (
                    <div className="py-14 text-center">
                      <Package className="mx-auto mb-3 h-9 w-9 stroke-[1.3] text-[#748096]" />
                      <p className="text-sm font-bold text-[#071836]">هنوز سفارشی ثبت نکرده‌اید</p>
                      <p className="mt-1 text-xs text-[#4c5870]">
                        سفارش‌هایی که با این حساب ثبت شوند اینجا نمایش داده می‌شوند.
                      </p>
                    </div>
                  ) : (
                    <ul className="space-y-3">
                      {customerOrders.map((order) => (
                        <li
                          key={order.id}
                          className="space-y-2.5 rounded-lg border border-[#e2e6ef] p-4"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="text-sm font-bold tabular-nums text-[#071836]">
                                سفارش ZX-{toFaDigits(order.id)}
                              </p>
                              <p className="mt-0.5 text-[11px] text-[#4c5870]">
                                {order.paymentMethod === 'cod' ? 'پرداخت در محل' : 'پرداخت اینترنتی'}
                              </p>
                            </div>
                            <span className="text-xs font-semibold text-[var(--color-accent)]">
                              {order.status}
                            </span>
                          </div>
                          <p className="text-xs leading-relaxed text-[#4c5870]">
                            {order.items
                              .map((i) => `${i.name} × ${toFaDigits(i.quantity)}`)
                              .join('، ')}
                          </p>
                          <div className="flex justify-between border-t border-[#eceef2] pt-2 text-xs font-bold tabular-nums text-[#071836]">
                            <span>مبلغ کل</span>
                            <span>{formatToman(order.total)}</span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {activeTab === 'addresses' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-[#4c5870]">
                      نشانی پیش‌فرض به‌صورت خودکار در سبد خرید پر می‌شود.
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowAddrForm((v) => !v)}
                      className="inline-flex h-8 items-center gap-1 rounded-md bg-[var(--color-accent)] px-3 text-xs font-semibold text-white whitespace-nowrap"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>{showAddrForm ? 'بستن' : 'نشانی جدید'}</span>
                    </button>
                  </div>

                  {showAddrForm && (
                    <form
                      onSubmit={handleAddAddress}
                      className="space-y-3 rounded-lg border border-[#e2e6ef] bg-[#f7f9fc] p-3.5"
                    >
                      <div className="grid grid-cols-2 gap-2.5">
                        <input
                          type="text"
                          value={addrTitle}
                          onChange={(e) => setAddrTitle(e.target.value)}
                          placeholder="عنوان (مثلاً خانه)"
                          className="h-9 rounded-md border border-[#d6d9df] bg-white px-2.5 text-xs"
                        />
                        <input
                          type="text"
                          value={addrCity}
                          onChange={(e) => setAddrCity(e.target.value)}
                          placeholder="شهر / استان *"
                          required
                          className="h-9 rounded-md border border-[#d6d9df] bg-white px-2.5 text-xs"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2.5">
                        <input
                          type="text"
                          value={addrFullName}
                          onChange={(e) => setAddrFullName(e.target.value)}
                          placeholder="نام گیرنده"
                          className="h-9 rounded-md border border-[#d6d9df] bg-white px-2.5 text-xs"
                        />
                        <input
                          type="tel"
                          dir="ltr"
                          value={addrPhone}
                          onChange={(e) => setAddrPhone(e.target.value)}
                          placeholder="شماره تماس"
                          className="h-9 rounded-md border border-[#d6d9df] bg-white px-2.5 text-right text-xs tabular-nums"
                        />
                      </div>
                      <textarea
                        rows={2}
                        required
                        value={addrLine}
                        onChange={(e) => setAddrLine(e.target.value)}
                        placeholder="نشانی دقیق پستی *"
                        className="w-full rounded-md border border-[#d6d9df] bg-white px-2.5 py-2 text-xs"
                      />
                      <div className="flex items-center justify-between gap-2">
                        <input
                          type="text"
                          dir="ltr"
                          value={addrPostal}
                          onChange={(e) => setAddrPostal(e.target.value)}
                          placeholder="کد پستی"
                          className="h-9 flex-1 rounded-md border border-[#d6d9df] bg-white px-2.5 text-right text-xs tabular-nums"
                        />
                        <button
                          type="submit"
                          className="h-9 rounded-md bg-[var(--color-accent)] px-4 text-xs font-semibold text-white"
                        >
                          ذخیره نشانی
                        </button>
                      </div>
                    </form>
                  )}

                  {customer.addresses.length === 0 ? (
                    <p className="py-10 text-center text-xs text-[#748096]">
                      هنوز نشانی ذخیره نشده است.
                    </p>
                  ) : (
                    <ul className="space-y-2.5">
                      {customer.addresses.map((addr) => (
                        <li
                          key={addr.id}
                          className={`rounded-lg border p-3.5 ${
                            addr.isDefault
                              ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)]'
                              : 'border-[#e2e6ef] bg-white'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="text-xs font-bold text-[#071836]">
                                {addr.title} · {addr.city}
                                {addr.isDefault ? ' (پیش‌فرض)' : ''}
                              </p>
                              <p className="mt-1 text-xs leading-relaxed text-[#4c5870]">
                                {addr.address}
                              </p>
                              <p className="mt-1 text-[11px] text-[#748096] tabular-nums">
                                {addr.fullName} · {toFaDigits(addr.phone)}
                              </p>
                            </div>
                            <button
                              type="button"
                              aria-label="حذف نشانی"
                              onClick={() => handleDeleteAddress(addr.id)}
                              className="p-1 text-[#748096] hover:text-[#ef394e]"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                          {!addr.isDefault && (
                            <button
                              type="button"
                              onClick={() => handleSetDefaultAddress(addr.id)}
                              className="mt-2 text-[11px] font-semibold text-[var(--color-accent)] hover:underline"
                            >
                              انتخاب به عنوان نشانی پیش‌فرض
                            </button>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {activeTab === 'wishlist' && (
                <div>
                  {wishedProducts.length === 0 ? (
                    <div className="py-14 text-center">
                      <Heart className="mx-auto mb-3 h-9 w-9 stroke-[1.3] text-[#748096]" />
                      <p className="text-sm font-bold text-[#071836]">لیست علاقه‌مندی‌ها خالی است</p>
                    </div>
                  ) : (
                    <ul className="divide-y divide-[#eceef2]">
                      {wishedProducts.map((product) => (
                        <li key={product.id} className="flex items-center gap-3 py-3.5">
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onSelectProduct(product);
                            }}
                            className="h-16 w-16 shrink-0 overflow-hidden rounded-md bg-[#f5f7fa]"
                          >
                            <ProductImage
                              src={product.image}
                              alt={product.name}
                              brandName={settings.brandName}
                              logoUrl={settings.logoUrl}
                              svgKind={product.svgKind}
                              compact
                            />
                          </button>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-semibold text-[#071836]">
                              {product.name}
                            </p>
                            <p className="mt-0.5 text-xs font-bold tabular-nums text-[var(--color-accent)]">
                              {formatToman(product.price)}
                            </p>
                          </div>
                          <div className="flex shrink-0 items-center gap-1">
                            <button
                              type="button"
                              onClick={() => onQuickAddProduct(product)}
                              aria-label="افزودن به سبد خرید"
                              className="flex h-8 w-8 items-center justify-center rounded-md bg-[var(--color-accent-soft)] text-[var(--color-accent)] hover:bg-[var(--color-accent)] hover:text-white"
                            >
                              <ShoppingCart className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onToggleWishlist(product.id)}
                              aria-label="حذف از علاقه‌مندی‌ها"
                              className="flex h-8 w-8 items-center justify-center rounded-md text-[#748096] hover:text-[#ef394e]"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {activeTab === 'coupons' && (
                <div className="space-y-3">
                  {activeCoupons.length === 0 ? (
                    <p className="py-12 text-center text-xs text-[#748096]">
                      در حال حاضر کد تخفیف فعالی ثبت نشده است.
                    </p>
                  ) : (
                    activeCoupons.map((cp) => (
                      <div
                        key={cp.id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-dashed border-[var(--color-accent)]/40 bg-[var(--color-accent-soft)] p-4"
                      >
                        <div className="min-w-0 space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-[#071836]" dir="ltr">
                              {cp.code}
                            </span>
                            <span className="text-xs font-semibold text-[var(--color-accent)] tabular-nums">
                              {cp.type === 'percent'
                                ? `${toFaDigits(cp.value)}٪ تخفیف`
                                : formatToman(cp.value)}
                            </span>
                          </div>
                          <p className="text-xs text-[#4c5870]">{cp.description}</p>
                          {cp.minOrder > 0 && (
                            <p className="text-[11px] text-[#748096] tabular-nums">
                              حداقل خرید: {formatToman(cp.minOrder)}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopyCoupon(cp.code)}
                          className="inline-flex h-9 shrink-0 items-center gap-1 rounded-lg bg-white px-3 text-xs font-semibold text-[var(--color-accent)] shadow-sm"
                        >
                          {copiedCode === cp.code ? (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              <span>کپی شد</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              <span>کپی</span>
                            </>
                          )}
                        </button>
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeTab === 'support' && (
                <div className="space-y-4">
                  <div className="space-y-1.5 rounded-lg border border-[#e2e6ef] bg-[#f7f9fc] p-4 text-xs">
                    <p className="font-bold text-[#071836]">ساعات پاسخگویی: {cfg.supportHours}</p>
                    <p className="tabular-nums text-[#4c5870]">تلفن: {settings.phone}</p>
                    <p className="leading-relaxed text-[#4c5870]">{cfg.supportNote}</p>
                  </div>

                  {/* Direct Messengers */}
                  {(settings.support.whatsappEnabled ||
                    settings.support.telegramEnabled ||
                    settings.support.rubikaEnabled) && (
                    <div className="grid grid-cols-3 gap-2">
                      {settings.support.whatsappEnabled &&
                        (buildWhatsAppUrl(settings.support.whatsapp) ? (
                          <a
                            href={buildWhatsAppUrl(settings.support.whatsapp)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-[#16a34a] px-2 text-xs font-semibold text-white"
                          >
                            <WhatsAppIcon className="h-3.5 w-3.5" />
                            <span>{settings.support.whatsappLabel}</span>
                          </a>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onOpenSupportDrawer('new');
                            }}
                            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-dashed border-[#cbd5e1] px-2 text-[11px] font-medium text-[#64748b]"
                          >
                            <WhatsAppIcon className="h-3.5 w-3.5" />
                            <span>{settings.support.whatsappLabel}</span>
                          </button>
                        ))}
                      {settings.support.telegramEnabled &&
                        (buildTelegramUrl(settings.support.telegram) ? (
                          <a
                            href={buildTelegramUrl(settings.support.telegram)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-[#0088cc] px-2 text-xs font-semibold text-white"
                          >
                            <TelegramIcon className="h-3.5 w-3.5" />
                            <span>{settings.support.telegramLabel}</span>
                          </a>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onOpenSupportDrawer('new');
                            }}
                            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-dashed border-[#cbd5e1] px-2 text-[11px] font-medium text-[#64748b]"
                          >
                            <TelegramIcon className="h-3.5 w-3.5" />
                            <span>{settings.support.telegramLabel}</span>
                          </button>
                        ))}
                      {settings.support.rubikaEnabled &&
                        (buildRubikaUrl(settings.support.rubika) ? (
                          <a
                            href={buildRubikaUrl(settings.support.rubika)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-[#5b21b6] px-2 text-xs font-semibold text-white"
                          >
                            <RubikaIcon className="h-3.5 w-3.5" />
                            <span>{settings.support.rubikaLabel}</span>
                          </a>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onOpenSupportDrawer('new');
                            }}
                            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-dashed border-[#cbd5e1] px-2 text-[11px] font-medium text-[#64748b]"
                          >
                            <RubikaIcon className="h-3.5 w-3.5" />
                            <span>{settings.support.rubikaLabel}</span>
                          </button>
                        ))}
                    </div>
                  )}

                  <form onSubmit={handleSendSupport} className="space-y-3">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-[#4c5870]">
                        موضوع تیکت *
                      </label>
                      <input
                        type="text"
                        required
                        value={msgSubject}
                        onChange={(e) => setMsgSubject(e.target.value)}
                        placeholder="مثلاً: پیگیری سفارش یا سوال درباره محصول"
                        className="h-10 w-full rounded-lg border border-[#d6d9df] px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-[#4c5870]">
                        متن پیام *
                      </label>
                      <textarea
                        rows={3}
                        required
                        value={msgBody}
                        onChange={(e) => setMsgBody(e.target.value)}
                        placeholder="پیام خود را بنویسید..."
                        className="w-full rounded-lg border border-[#d6d9df] px-3 py-2 text-sm"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="submit"
                        className="h-10 flex-1 rounded-lg bg-[var(--color-accent)] text-sm font-semibold text-white hover:opacity-90"
                      >
                        ارسال سریع تیکت
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenSupportDrawer('new');
                        }}
                        className="h-10 shrink-0 rounded-lg border border-[#d6d9df] px-3 text-xs font-semibold text-[#071836] hover:bg-[#f7f9fc]"
                      >
                        فرم کامل
                      </button>
                    </div>
                  </form>

                  {/* Customer's recent tickets with owner replies */}
                  {tickets.filter(
                    (t) =>
                      t.customerId === customer.id ||
                      t.customerPhone.replace(/[^\d۰-۹]/g, '') ===
                        customer.phone.replace(/[^\d۰-۹]/g, ''),
                  ).length > 0 && (
                    <div className="space-y-2 border-t border-[#e2e6ef] pt-4">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-bold text-[#071836]">تیکت‌های اخیر شما</p>
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onOpenSupportDrawer('tickets');
                          }}
                          className="text-[11px] font-semibold text-[var(--color-accent)] hover:underline"
                        >
                          مشاهده همه
                        </button>
                      </div>
                      <ul className="space-y-2">
                        {tickets
                          .filter(
                            (t) =>
                              t.customerId === customer.id ||
                              t.customerPhone.replace(/[^\d۰-۹]/g, '') ===
                                customer.phone.replace(/[^\d۰-۹]/g, ''),
                          )
                          .slice(0, 3)
                          .map((t) => {
                            const status = getTicketStatus(t);
                            return (
                              <li
                                key={t.id}
                                className="space-y-1.5 rounded-lg border border-[#e2e6ef] p-3 text-xs"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="truncate font-semibold text-[#071836]">
                                    {t.subject}
                                  </span>
                                  <span
                                    className={`shrink-0 rounded border px-1.5 py-0.5 text-[10px] font-semibold ${TICKET_STATUS_STYLES[status]}`}
                                  >
                                    {TICKET_STATUS_LABELS[status]}
                                  </span>
                                </div>
                                {t.ownerReply && (
                                  <p className="rounded bg-[var(--color-accent-soft)] p-2 text-[11px] leading-relaxed text-[#071836]">
                                    پاسخ: {t.ownerReply}
                                  </p>
                                )}
                              </li>
                            );
                          })}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
