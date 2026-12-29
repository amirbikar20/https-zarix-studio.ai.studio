import { Lock, LogOut, ShieldAlert, X } from 'lucide-react';
import { OWNER_ADMIN_EMAIL } from '../lib/firebase';

interface AdminAuthModalProps {
  open: boolean;
  userEmail: string | null;
  authLoading: boolean;
  errorText: string;
  onClose: () => void;
  onGoogleSignIn: () => void;
  onSignOut: () => void;
}

export function AdminAuthModal({
  open,
  userEmail,
  authLoading,
  errorText,
  onClose,
  onGoogleSignIn,
  onSignOut,
}: AdminAuthModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="ورود اختصاصی مدیریت سایت"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md space-y-5 rounded-2xl bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
              {userEmail ? <ShieldAlert className="h-5 w-5" /> : <Lock className="h-5 w-5" />}
            </div>
            <div>
              <h2 className="text-base font-bold text-[#071836]">
                {userEmail ? 'دسترسی غیرمجاز' : 'ورود اختصاصی مدیر سایت'}
              </h2>
              <p className="text-[11px] text-[#748096]">محافظت‌شده با احراز هویت گوگل</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن"
            className="flex h-8 w-8 items-center justify-center rounded-md hover:bg-[#f2f4f8]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {userEmail ? (
          <div className="space-y-4">
            <div className="space-y-1.5 rounded-xl border border-[#fecaca] bg-[#fef2f2] p-4 text-xs leading-relaxed text-[#991b1b]">
              <p className="font-bold">این پنل فقط مختص مالک فروشگاه است.</p>
              <p>
                شما با ایمیل{' '}
                <span dir="ltr" className="font-semibold">
                  {userEmail}
                </span>{' '}
                وارد شده‌اید که مجوز مدیریت ندارد.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#d6d9df] bg-white px-4 text-xs font-semibold text-[#071836] hover:bg-[#f7f9fc]"
              >
                <LogOut className="h-4 w-4" />
                <span>خروج و تغییر حساب</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="h-10 rounded-lg bg-[#071836] px-4 text-xs font-semibold text-white"
              >
                بستن
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-xs leading-relaxed text-[#4c5870]">
              برای باز کردن پنل «مدیریت سایت»، ویرایش محصولات، تغییر شماره‌های تلگرام/واتساپ/روبیکا و مشاهده سفارش‌ها و تیکت‌ها، با حساب گوگل مالک فروشگاه وارد شوید.
            </p>
            <div className="rounded-lg border border-[#e2e6ef] bg-[#f7f9fc] px-3.5 py-2.5 text-[11px] text-[#4c5870]">
              حساب مجاز مدیریت:{' '}
              <span dir="ltr" className="font-semibold text-[#071836]">
                {OWNER_ADMIN_EMAIL}
              </span>
            </div>
            {errorText && (
              <p className="rounded-lg bg-[#fef2f2] px-3 py-2 text-xs text-[#991b1b]">{errorText}</p>
            )}
            <button
              type="button"
              disabled={authLoading}
              onClick={onGoogleSignIn}
              className="inline-flex h-11 w-full items-center justify-center gap-2.5 rounded-lg bg-[var(--color-accent)] px-4 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              <span>{authLoading ? 'در حال اتصال به گوگل...' : 'ورود با حساب گوگل مدیر'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
