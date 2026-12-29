import { FormEvent, useEffect, useState } from 'react';
import { Lock, LogOut, ShieldCheck, X } from 'lucide-react';
import { AdminSecurityConfig } from '../types/store';
import { hashAdminPasscode, timingSafeEqualHex } from '../utils/security';
import { toFaDigits } from '../data/initialData';

interface AdminLockModalProps {
  open: boolean;
  adminSecurity: AdminSecurityConfig;
  onUnlock: () => void;
  onClose: () => void;
  onSignOut: () => void;
}

const MAX_ATTEMPTS = 5;
const COOLDOWN_SECONDS = 60;

export function AdminLockModal({
  open,
  adminSecurity,
  onUnlock,
  onClose,
  onSignOut,
}: AdminLockModalProps) {
  const [passcode, setPasscode] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [errorText, setErrorText] = useState('');
  const [attempts, setAttempts] = useState(0);
  const [cooldownLeft, setCooldownLeft] = useState(0);

  useEffect(() => {
    if (cooldownLeft <= 0) return;
    const t = window.setInterval(() => {
      setCooldownLeft((c) => (c > 1 ? c - 1 : 0));
    }, 1000);
    return () => window.clearInterval(t);
  }, [cooldownLeft]);

  useEffect(() => {
    if (!open) {
      setPasscode('');
      setErrorText('');
    }
  }, [open]);

  if (!open) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (cooldownLeft > 0 || !passcode) return;
    setVerifying(true);
    setErrorText('');
    try {
      const candidateHash = await hashAdminPasscode(passcode, adminSecurity.pinSalt);
      if (timingSafeEqualHex(candidateHash, adminSecurity.pinHash)) {
        setAttempts(0);
        setPasscode('');
        onUnlock();
      } else {
        const nextAttempts = attempts + 1;
        setAttempts(nextAttempts);
        setPasscode('');
        if (nextAttempts >= MAX_ATTEMPTS) {
          setCooldownLeft(COOLDOWN_SECONDS);
          setAttempts(0);
          setErrorText(
            `تعداد تلاش‌های ناموفق بیش از حد مجاز بود. لطفاً ${toFaDigits(COOLDOWN_SECONDS)} ثانیه صبر کنید.`,
          );
        } else {
          setErrorText(
            `رمز دوم نادرست است. (${toFaDigits(MAX_ATTEMPTS - nextAttempts)} تلاش باقی‌مانده)`,
          );
        }
      }
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="بازگشایی قفل پنل مدیریت"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm space-y-5 rounded-2xl bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#071836]">قفل دوم پنل مدیریت</h2>
              <p className="text-[11px] text-[#748096]">برای ورود به پنل ویرایش رمز دوم را وارد کنید</p>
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

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-3.5">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#4c5870]">
              رمز دوم اختصاصی مدیر
            </label>
            <input
              type="password"
              dir="ltr"
              autoFocus
              autoComplete="current-password"
              disabled={cooldownLeft > 0 || verifying}
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder="••••••••"
              className="h-11 w-full rounded-lg border border-[#d6d9df] px-3 text-left text-sm disabled:bg-[#f7f9fc]"
            />
          </div>

          {errorText && (
            <p className="rounded-lg bg-[#fef2f2] px-3 py-2 text-xs text-[#991b1b]">{errorText}</p>
          )}

          <button
            type="submit"
            disabled={cooldownLeft > 0 || verifying || !passcode}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[var(--color-accent)] text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60"
          >
            <Lock className="h-4 w-4" />
            <span>
              {cooldownLeft > 0
                ? `لطفاً ${toFaDigits(cooldownLeft)} ثانیه صبر کنید`
                : verifying
                  ? 'در حال بررسی...'
                  : 'باز کردن پنل مدیریت'}
            </span>
          </button>
        </form>

        <div className="flex items-center justify-between border-t border-[#e2e6ef] pt-3">
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#4c5870] hover:text-[#ef394e]"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>خروج کامل از حساب گوگل</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="text-[11px] font-medium text-[#748096] hover:text-[#071836]"
          >
            انصراف
          </button>
        </div>
      </div>
    </div>
  );
}
