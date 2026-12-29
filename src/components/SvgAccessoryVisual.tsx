import { BRAND_LOGO_PATH } from '../data/initialData';
import { SvgVisualKind } from '../types/store';

interface SvgAccessoryVisualProps {
  kind: SvgVisualKind;
  brandName: string;
  logoUrl?: string;
  compact?: boolean;
}

export function SvgAccessoryVisual({ kind, brandName, logoUrl, compact = false }: SvgAccessoryVisualProps) {
  if (kind === 'glass') {
    return (
      <div
        className="flex h-full w-full items-center justify-center bg-[#f3f4f6] p-4"
        aria-label="گلس محافظ صفحه‌نمایش سرامیکی"
      >
        <svg viewBox="0 0 240 180" className="h-full w-full max-h-[160px]" aria-hidden="true">
          <defs>
            <linearGradient id="glassGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
              <stop offset="45%" stopColor="#dfe4ec" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#cfd6e2" stopOpacity="0.95" />
            </linearGradient>
          </defs>
          <rect x="86" y="18" width="76" height="144" rx="14" fill="#d1d6de" opacity="0.55" />
          <rect x="74" y="12" width="76" height="144" rx="14" fill="url(#glassGrad)" stroke="#7e8794" strokeWidth="1.8" />
          <rect x="98" y="20" width="28" height="6" rx="3" fill="#2d333d" opacity="0.8" />
          <line x1="84" y1="54" x2="138" y2="28" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" opacity="0.7" />
          <line x1="84" y1="74" x2="116" y2="58" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" opacity="0.55" />
          {!compact && (
            <text x="112" y="138" textAnchor="middle" fill="#4b5563" fontSize="10" fontWeight="700">
              9H MATTE
            </text>
          )}
        </svg>
      </div>
    );
  }

  if (kind === 'cable') {
    return (
      <div
        className="flex h-full w-full items-center justify-center bg-[#f3f4f6] p-4"
        aria-label="کابل شارژ فست تایپ‌سی ۲۴۰ وات"
      >
        <svg viewBox="0 0 240 180" className="h-full w-full max-h-[160px]" aria-hidden="true">
          <circle cx="120" cy="86" r="46" fill="none" stroke="#2c313a" strokeWidth="8" />
          <circle cx="120" cy="86" r="37" fill="none" stroke="#484f5c" strokeWidth="5" strokeDasharray="6 4" />
          <path d="M 78 106 L 52 132" stroke="#2c313a" strokeWidth="6" strokeLinecap="round" />
          <path d="M 162 106 L 188 132" stroke="#2c313a" strokeWidth="6" strokeLinecap="round" />
          <rect x="38" y="128" width="22" height="14" rx="3" transform="rotate(-45 49 135)" fill="#4b5563" />
          <rect x="180" y="128" width="22" height="14" rx="3" transform="rotate(45 191 135)" fill="#4b5563" />
          <rect x="108" y="122" width="24" height="16" rx="3" fill="#0066e5" />
          {!compact && (
            <text x="120" y="133" textAnchor="middle" fill="#ffffff" fontSize="8" fontWeight="700">
              240W
            </text>
          )}
        </svg>
      </div>
    );
  }

  return (
    <div
      className="flex h-full w-full items-center justify-center bg-[#eef5ff] p-4"
      aria-label={`کارت هدیه دیجیتال ${brandName}`}
    >
      <div
        className={`relative flex w-full flex-col justify-between overflow-hidden rounded-lg bg-gradient-to-l from-[#071836] via-[#0b2a60] to-[#0066e5] text-white shadow-sm ${
          compact ? 'h-full p-2' : 'aspect-[16/10] max-w-[92%] p-5'
        }`}
      >
        <div className="pointer-events-none absolute inset-0 opacity-15">
          <svg viewBox="0 0 260 160" className="h-full w-full" preserveAspectRatio="none" aria-hidden="true">
            <circle cx="38" cy="40" r="48" fill="#ffffff" />
            <circle cx="220" cy="140" r="56" fill="#38bdf8" />
          </svg>
        </div>
        <div className="relative flex items-center justify-between gap-2">
          <div className="flex items-center rounded bg-white px-2 py-1">
            <img
              src={logoUrl || BRAND_LOGO_PATH}
              alt={brandName}
              className={compact ? 'h-3 w-auto object-contain' : 'h-5 w-auto object-contain'}
            />
          </div>
          {!compact && <span className="text-[11px] font-medium text-white/90">تحویل آنی</span>}
        </div>
        {!compact && (
          <div className="relative border-t border-white/25 pt-3">
            <p className="text-xs text-white/85">کارت هدیه دیجیتال</p>
            <p className="text-sm font-semibold">قابل استفاده در همه دسته‌بندی‌ها</p>
          </div>
        )}
      </div>
    </div>
  );
}
