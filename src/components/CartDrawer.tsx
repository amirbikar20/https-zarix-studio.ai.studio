import { FormEvent, useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Minus,
  Plus,
  ShoppingCart,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import {
  CartItem,
  CustomerDetails,
  CustomerProfile,
  DiscountCoupon,
  Order,
  PaymentMethod,
  Product,
  StoreSettings,
} from '../types/store';
import { formatToman, toFaDigits } from '../data/initialData';
import { ProductImage } from './ProductImage';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  products: Product[];
  settings: StoreSettings;
  coupons: DiscountCoupon[];
  customerProfile: CustomerProfile | null;
  isSignedIn?: boolean;
  onGoogleSignIn: () => void;
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onPlaceOrder: (
    customer: CustomerDetails,
    paymentMethod: PaymentMethod,
    coupon?: { code: string; discount: number },
  ) => Order;
}

type DrawerStep = 'cart' | 'checkout' | 'confirmed';

export function CartDrawer({
  open,
  items,
  products,
  settings,
  coupons,
  customerProfile,
  isSignedIn,
  onGoogleSignIn,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onPlaceOrder,
}: CartDrawerProps) {
  const [step, setStep] = useState<DrawerStep>('cart');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<DiscountCoupon | null>(null);
  const [couponFeedback, setCouponFeedback] = useState('');

  const [customer, setCustomer] = useState<CustomerDetails>({
    fullName: '',
    phone: '',
    city: '',
    address: '',
    postalCode: '',
    note: '',
  });

  useEffect(() => {
    if (open && customerProfile && !customer.fullName && !customer.phone) {
      const defAddr =
        customerProfile.addresses.find((a) => a.isDefault) ?? customerProfile.addresses[0];
      setCustomer({
        fullName: defAddr?.fullName || customerProfile.fullName,
        phone: defAddr?.phone || customerProfile.phone,
        city: defAddr?.city || '',
        address: defAddr?.address || '',
        postalCode: defAddr?.postalCode || '',
        note: '',
      });
    }
  }, [open, customerProfile]);

  useEffect(() => {
    const { codEnabled, onlinePaymentEnabled } = settings.integrations.payment;
    if (paymentMethod === 'cod' && !codEnabled && onlinePaymentEnabled) {
      setPaymentMethod('online');
    } else if (paymentMethod === 'online' && !onlinePaymentEnabled && codEnabled) {
      setPaymentMethod('cod');
    }
  }, [settings.integrations.payment.codEnabled, settings.integrations.payment.onlinePaymentEnabled, paymentMethod]);

  useEffect(() => {
    if (!open) {
      const timer = window.setTimeout(() => {
        if (step === 'confirmed') {
          setStep('cart');
          setConfirmedOrder(null);
          setAppliedCoupon(null);
          setCouponInput('');
          setCouponFeedback('');
        }
        setErrorMsg('');
      }, 250);
      return () => window.clearTimeout(timer);
    }
  }, [open, step]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const enrichedItems = items
    .map((item) => ({
      ...item,
      product: products.find((p) => p.id === item.productId),
    }))
    .filter((entry): entry is CartItem & { product: Product } => Boolean(entry.product));

  const subtotal = enrichedItems.reduce((sum, entry) => sum + entry.unitPrice * entry.quantity, 0);
  const discountTotal = enrichedItems.reduce((sum, entry) => {
    const compareUnit = entry.product.compareAtPrice
      ? entry.product.compareAtPrice + (entry.unitPrice - entry.product.price)
      : entry.unitPrice;
    return sum + Math.max(0, compareUnit - entry.unitPrice) * entry.quantity;
  }, 0);

  const couponDiscount =
    appliedCoupon && subtotal >= appliedCoupon.minOrder
      ? appliedCoupon.type === 'percent'
        ? Math.round((subtotal * appliedCoupon.value) / 100)
        : Math.min(subtotal, appliedCoupon.value)
      : 0;

  const afterCoupon = Math.max(0, subtotal - couponDiscount);
  const hasFreeShipping = afterCoupon >= settings.freeShippingThreshold || subtotal === 0;
  const shippingFee = hasFreeShipping ? 0 : settings.flatShippingFee;
  const total = afterCoupon + shippingFee;
  const remainingForFree = Math.max(0, settings.freeShippingThreshold - afterCoupon);
  const progressPct = Math.min(100, (afterCoupon / Math.max(1, settings.freeShippingThreshold)) * 100);

  const handleApplyCoupon = () => {
    const code = couponInput.trim().toUpperCase();
    if (!code) return;
    const match = coupons.find((c) => c.active && c.code.toUpperCase() === code);
    if (!match) {
      setAppliedCoupon(null);
      setCouponFeedback('کد تخفیف معتبر نیست یا منقضی شده است.');
      return;
    }
    if (subtotal < match.minOrder) {
      setAppliedCoupon(null);
      setCouponFeedback(`حداقل مبلغ خرید برای این کد ${formatToman(match.minOrder)} است.`);
      return;
    }
    setAppliedCoupon(match);
    setCouponFeedback(`کد ${match.code} با موفقیت اعمال شد.`);
  };

  const handleCheckoutSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!customer.fullName.trim()) {
      setErrorMsg('لطفاً نام و نام خانوادگی گیرنده را وارد کنید.');
      return;
    }
    const cleanPhone = customer.phone.replace(/[^\d۰-۹]/g, '');
    if (cleanPhone.length < 10) {
      setErrorMsg('لطفاً شماره موبایل معتبر وارد کنید.');
      return;
    }
    if (!customer.city.trim() || !customer.address.trim()) {
      setErrorMsg('لطفاً شهر و نشانی دقیق تحویل را وارد کنید.');
      return;
    }
    setErrorMsg('');
    const order = onPlaceOrder(
      customer,
      paymentMethod,
      appliedCoupon && couponDiscount > 0
        ? { code: appliedCoupon.code, discount: couponDiscount }
        : undefined,
    );
    setConfirmedOrder(order);
    setStep('confirmed');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45"
      role="dialog"
      aria-modal="true"
      aria-label="سبد خرید"
      onClick={onClose}
    >
      <aside
        className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#e4e5e9] px-5 py-4">
          <div className="flex items-center gap-2.5">
            {step === 'checkout' && (
              <button
                type="button"
                aria-label="بازگشت به سبد خرید"
                onClick={() => {
                  setStep('cart');
                  setErrorMsg('');
                }}
                className="flex h-8 w-8 items-center justify-center rounded-md hover:bg-[#f2f4f8]"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
            <h2 className="text-base font-bold text-[#071836]">
              {step === 'cart' &&
                `سبد خرید (${toFaDigits(enrichedItems.reduce((s, i) => s + i.quantity, 0))} کالا)`}
              {step === 'checkout' && 'نشانی و روش پرداخت'}
              {step === 'confirmed' && 'سفارش شما ثبت شد'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="بستن سبد خرید"
            className="flex h-9 w-9 items-center justify-center rounded-md hover:bg-[#f2f4f8]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {step === 'cart' && (
          <>
            {enrichedItems.length > 0 && (
              <div className="border-b border-[#e4e5e9] bg-[#f7f9fc] px-5 py-3">
                <p className="mb-2 text-xs font-medium text-[#4c5870] tabular-nums">
                  {remainingForFree === 0
                    ? 'ارسال این سفارش برای شما رایگان است.'
                    : `${formatToman(remainingForFree)} تا ارسال رایگان باقی مانده است.`}
                </p>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#e4e5e9]">
                  <div
                    className="h-full bg-[#00a049] transition-transform duration-300 origin-right"
                    style={{ transform: `scaleX(${progressPct / 100})` }}
                  />
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto px-5 py-4">
              {enrichedItems.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
                  <ShoppingCart className="h-10 w-10 stroke-[1.3] text-[#748096]" />
                  <p className="text-sm font-bold text-[#071836]">سبد خرید شما خالی است!</p>
                  <p className="max-w-[240px] text-xs leading-relaxed text-[#4c5870]">
                    می‌توانید برای مشاهده محصولات بیشتر به بخش پیشنهادهای شگفت‌انگیز سر بزنید.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-2 h-10 rounded-lg border border-[var(--color-accent)] px-5 text-xs font-semibold text-[var(--color-accent)] hover:bg-[var(--color-accent-soft)]"
                  >
                    مشاهده محصولات
                  </button>
                </div>
              ) : (
                <ul className="divide-y divide-[#eceef2]">
                  {enrichedItems.map((entry) => (
                    <li key={entry.key} className="flex gap-3.5 py-4 first:pt-0">
                      <div className="h-20 w-20 shrink-0 overflow-hidden rounded-md border border-[#e4e5e9] bg-[#f5f7fa]">
                        <ProductImage
                          src={entry.product.image}
                          alt={entry.product.name}
                          brandName={settings.brandName}
                          logoUrl={settings.logoUrl}
                          svgKind={entry.product.svgKind}
                          compact
                        />
                      </div>

                      <div className="flex flex-1 flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="line-clamp-2 text-[13px] font-medium leading-snug text-[#071836]">
                              {entry.product.name}
                            </h3>
                            <p className="mt-0.5 text-[11px] text-[#4c5870]">
                              {entry.variantLabel} · {entry.product.brand}
                            </p>
                          </div>
                          <button
                            type="button"
                            aria-label={`حذف ${entry.product.name}`}
                            onClick={() => onRemoveItem(entry.key)}
                            className="p-1 text-[#748096] hover:text-[#ef394e]"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="flex h-8 items-center rounded-md border border-[#d6d9df]">
                            <button
                              type="button"
                              aria-label="کاهش تعداد"
                              onClick={() => onUpdateQty(entry.key, -1)}
                              className="flex h-full w-8 items-center justify-center hover:bg-[#f2f4f8]"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="w-7 text-center text-xs font-semibold tabular-nums text-[var(--color-accent)]">
                              {toFaDigits(entry.quantity)}
                            </span>
                            <button
                              type="button"
                              aria-label="افزایش تعداد"
                              onClick={() => onUpdateQty(entry.key, 1)}
                              className="flex h-full w-8 items-center justify-center hover:bg-[#f2f4f8]"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>

                          <span className="text-sm font-bold tabular-nums text-[#071836]">
                            {formatToman(entry.unitPrice * entry.quantity)}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {enrichedItems.length > 0 && (
              <div className="space-y-3 border-t border-[#e4e5e9] bg-white px-5 py-4">
                {/* Discount Coupon Input */}
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <div className="relative flex-1">
                      <Tag className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#748096]" />
                      <input
                        type="text"
                        dir="ltr"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        placeholder="کد تخفیف (مثلاً ZARIX10)"
                        className="h-9 w-full rounded-md border border-[#d6d9df] pr-8 pl-2.5 text-left text-xs uppercase"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleApplyCoupon}
                      className="h-9 shrink-0 rounded-md border border-[var(--color-accent)]/35 bg-[var(--color-accent-soft)] px-3 text-xs font-semibold text-[var(--color-accent)] hover:bg-[var(--color-accent)] hover:text-white"
                    >
                      اعمال
                    </button>
                  </div>
                  {couponFeedback && (
                    <p
                      className={`text-[11px] font-medium ${
                        appliedCoupon ? 'text-[#00a049]' : 'text-[#ef394e]'
                      }`}
                    >
                      {couponFeedback}
                    </p>
                  )}
                </div>

                <div className="space-y-2 border-t border-[#eceef2] pt-3 text-xs">
                  <div className="flex justify-between text-[#4c5870]">
                    <span>قیمت کالاها</span>
                    <span className="tabular-nums text-[#071836]">
                      {formatToman(subtotal + discountTotal)}
                    </span>
                  </div>
                  {(discountTotal > 0 || couponDiscount > 0) && (
                    <div className="flex justify-between font-semibold text-[var(--color-accent)]">
                      <span>سود شما از این خرید</span>
                      <span className="tabular-nums">
                        {formatToman(discountTotal + couponDiscount)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#4c5870]">
                    <span>هزینه ارسال</span>
                    <span className="tabular-nums text-[#071836]">
                      {shippingFee === 0 ? 'رایگان' : formatToman(shippingFee)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-[#eceef2] pt-2.5 text-sm font-bold text-[#071836]">
                    <span>جمع سبد خرید</span>
                    <span className="tabular-nums">{formatToman(total)}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setStep('checkout')}
                  className="h-11 w-full rounded-lg bg-[var(--color-accent)] text-sm font-semibold text-white transition-opacity hover:opacity-90"
                >
                  تایید و تکمیل سفارش
                </button>
              </div>
            )}
          </>
        )}

        {step === 'checkout' && (
          <form onSubmit={handleCheckoutSubmit} className="flex flex-1 flex-col overflow-hidden">
            <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
              {errorMsg && (
                <div className="rounded-md border border-[#ef394e]/30 bg-[#fef2f3] px-3 py-2 text-xs font-medium text-[#b91c2c]">
                  {errorMsg}
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#4c5870]">
                  نام و نام خانوادگی *
                </label>
                <input
                  type="text"
                  value={customer.fullName}
                  onChange={(e) => setCustomer((c) => ({ ...c, fullName: e.target.value }))}
                  placeholder="مثلاً: علی رضایی"
                  className="h-10 w-full rounded-lg border border-[#d6d9df] px-3 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#4c5870]">
                    شماره موبایل *
                  </label>
                  <input
                    type="tel"
                    dir="ltr"
                    value={customer.phone}
                    onChange={(e) => setCustomer((c) => ({ ...c, phone: e.target.value }))}
                    placeholder="09123456789"
                    className="h-10 w-full rounded-lg border border-[#d6d9df] px-3 text-right text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#4c5870]">
                    شهر / استان *
                  </label>
                  <input
                    type="text"
                    value={customer.city}
                    onChange={(e) => setCustomer((c) => ({ ...c, city: e.target.value }))}
                    placeholder="تهران"
                    className="h-10 w-full rounded-lg border border-[#d6d9df] px-3 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#4c5870]">
                  نشانی دقیق تحویل *
                </label>
                <textarea
                  rows={3}
                  value={customer.address}
                  onChange={(e) => setCustomer((c) => ({ ...c, address: e.target.value }))}
                  placeholder="خیابان، کوچه، پلاک و واحد"
                  className="w-full rounded-lg border border-[#d6d9df] px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#4c5870]">
                  کد پستی (اختیاری)
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={customer.postalCode}
                  onChange={(e) => setCustomer((c) => ({ ...c, postalCode: e.target.value }))}
                  placeholder="1456789123"
                  className="h-10 w-full rounded-lg border border-[#d6d9df] px-3 text-right text-sm tabular-nums"
                />
              </div>

              <div className="space-y-2 pt-1">
                <span className="block text-xs font-medium text-[#4c5870]">روش پرداخت</span>
                <div className="grid grid-cols-2 gap-2.5">
                  {settings.integrations.payment.codEnabled && (
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('cod')}
                      className={`min-h-[42px] rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                        paymentMethod === 'cod'
                          ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                          : 'border-[#d6d9df] text-[#4c5870]'
                      }`}
                    >
                      پرداخت در محل
                    </button>
                  )}
                  {settings.integrations.payment.onlinePaymentEnabled && (
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('online')}
                      className={`min-h-[42px] rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                        paymentMethod === 'online'
                          ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                          : 'border-[#d6d9df] text-[#4c5870]'
                      }`}
                    >
                      پرداخت اینترنتی
                    </button>
                  )}
                </div>
                {!settings.integrations.payment.codEnabled &&
                  !settings.integrations.payment.onlinePaymentEnabled && (
                    <p className="rounded-lg border border-[#fecaca] bg-[#fef2f2] px-3 py-2 text-[11px] leading-relaxed text-[#991b1b]">
                      در حال حاضر هیچ روش پرداختی فعال نیست. لطفاً با پشتیبانی تماس بگیرید.
                    </p>
                  )}
                {paymentMethod === 'online' &&
                  settings.integrations.payment.onlinePaymentEnabled &&
                  !settings.integrations.payment.onlineGatewayReady &&
                  settings.integrations.payment.onlinePaymentNotice && (
                    <p className="rounded-lg border border-[#fde68a] bg-[#fffbeb] px-3 py-2 text-[11px] leading-relaxed text-[#92400e]">
                      {settings.integrations.payment.onlinePaymentNotice}
                    </p>
                  )}
              </div>
            </div>

            <div className="space-y-3 border-t border-[#e4e5e9] bg-[#f7f9fc] px-5 py-4">
              <div className="flex justify-between text-sm font-bold text-[#071836]">
                <span>مبلغ قابل پرداخت</span>
                <span className="tabular-nums">{formatToman(total)}</span>
              </div>
              {isSignedIn ? (
                <button
                  type="submit"
                  disabled={
                    !settings.integrations.payment.codEnabled &&
                    !settings.integrations.payment.onlinePaymentEnabled
                  }
                  className="h-11 w-full rounded-lg bg-[var(--color-accent)] text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50"
                >
                  ثبت نهایی سفارش
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onGoogleSignIn}
                  className="h-11 w-full rounded-lg bg-[var(--color-accent)] text-sm font-semibold text-white hover:opacity-90"
                >
                  ورود با حساب گوگل و ثبت سفارش
                </button>
              )}
            </div>
          </form>
        )}

        {step === 'confirmed' && confirmedOrder && (
          <div className="flex flex-1 flex-col justify-between overflow-y-auto px-5 py-7">
            <div className="space-y-5">
              <div className="flex flex-col items-center gap-2.5 text-center">
                <CheckCircle2 className="h-12 w-12 stroke-[1.5] text-[#00a049]" />
                <h3 className="text-lg font-bold text-[#071836]">سفارش شما با موفقیت ثبت شد</h3>
                <p className="text-sm text-[#4c5870]">
                  کد پیگیری:{' '}
                  <span className="font-bold tabular-nums text-[#071836]">
                    ZX-{toFaDigits(confirmedOrder.id)}
                  </span>
                </p>
              </div>

              <div className="space-y-2.5 rounded-lg border border-[#e4e5e9] bg-[#f7f9fc] p-4 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#4c5870]">گیرنده</span>
                  <span className="font-semibold text-[#071836]">
                    {confirmedOrder.customer.fullName}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#4c5870]">شماره تماس</span>
                  <span className="font-semibold tabular-nums text-[#071836]">
                    {toFaDigits(confirmedOrder.customer.phone)}
                  </span>
                </div>
                {confirmedOrder.couponCode && (
                  <div className="flex justify-between text-[#00a049]">
                    <span>کد تخفیف ({confirmedOrder.couponCode})</span>
                    <span className="tabular-nums">
                      -{formatToman(confirmedOrder.couponDiscount ?? 0)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-[#4c5870]">وضعیت</span>
                  <span className="font-semibold text-[#00a049]">{confirmedOrder.status}</span>
                </div>
              </div>

              <div className="flex justify-between border-t border-[#e4e5e9] pt-4 text-sm font-bold text-[#071836]">
                <span>مبلغ کل سفارش</span>
                <span className="tabular-nums">{formatToman(confirmedOrder.total)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="mt-8 h-11 w-full rounded-lg bg-[var(--color-accent)] text-sm font-semibold text-white hover:opacity-90"
            >
              بازگشت به فروشگاه
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
