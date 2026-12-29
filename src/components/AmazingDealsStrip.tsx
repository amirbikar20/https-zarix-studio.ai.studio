import { useEffect, useState } from 'react';
import { ChevronLeft, Flame, Plus } from 'lucide-react';
import { DealsTheme, Product } from '../types/store';
import {
  formatNumberPlain,
  getDiscountPercent,
  toFaDigits,
} from '../data/initialData';
import { ProductImage } from './ProductImage';

interface AmazingDealsStripProps {
  products: Product[];
  brandName: string;
  logoUrl?: string;
  title: string;
  showTimer: boolean;
  limit: number;
  theme: DealsTheme;
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
  onViewAllDeals: () => void;
}

function getRemainingSecondsToday(): number {
  const now = new Date();
  const end = new Date(now);
  end.setHours(23, 59, 59, 999);
  return Math.max(0, Math.floor((end.getTime() - now.getTime()) / 1000));
}

function formatCountdown(totalSeconds: number) {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return {
    hours: toFaDigits(String(h).padStart(2, '0')),
    minutes: toFaDigits(String(m).padStart(2, '0')),
    seconds: toFaDigits(String(s).padStart(2, '0')),
  };
}

const THEME_BG: Record<DealsTheme, string> = {
  zarix: 'bg-gradient-to-l from-[#071836] via-[#0c2d6b] to-[#0066e5]',
  navy: 'bg-[#071836]',
  crimson: 'bg-[#ef394e]',
};

export function AmazingDealsStrip({
  products,
  brandName,
  logoUrl,
  title,
  showTimer,
  limit,
  theme,
  onSelectProduct,
  onQuickAdd,
  onViewAllDeals,
}: AmazingDealsStripProps) {
  const [secondsLeft, setSecondsLeft] = useState(getRemainingSecondsToday);

  useEffect(() => {
    if (!showTimer) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : getRemainingSecondsToday()));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [showTimer]);

  if (products.length === 0) return null;

  const { hours, minutes, seconds } = formatCountdown(secondsLeft);
  const visible = products.slice(0, Math.max(1, limit));

  return (
    <section
      id="amazing-deals"
      className={`overflow-hidden rounded-xl p-4 sm:p-5 ${THEME_BG[theme]}`}
      aria-labelledby="amazing-heading"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-stretch">
        <div className="flex shrink-0 flex-row items-center justify-between gap-4 px-2 py-1 text-white lg:w-[205px] lg:flex-col lg:justify-center lg:text-center">
          <div className="flex items-center gap-2 lg:flex-col">
            <Flame className="h-7 w-7 stroke-[1.7] text-white lg:h-10 lg:w-10" />
            <h2 id="amazing-heading" className="text-lg font-bold leading-snug lg:text-2xl">
              {title}
            </h2>
          </div>

          {showTimer && (
            <div
              className="flex items-center gap-1 text-sm font-bold tabular-nums text-[#071836]"
              dir="ltr"
              aria-label="زمان باقی‌مانده"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-md bg-white">
                {hours}
              </span>
              <span className="text-white">:</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-md bg-white">
                {minutes}
              </span>
              <span className="text-white">:</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-md bg-white">
                {seconds}
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={onViewAllDeals}
            className="hidden items-center gap-1 text-xs font-medium text-white whitespace-nowrap transition-opacity hover:opacity-85 lg:inline-flex"
          >
            <span>مشاهده همه</span>
            <ChevronLeft className="h-4 w-4" />
          </button>
        </div>

        <div
          className={`grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 ${
            visible.length <= 4 ? 'xl:grid-cols-4' : 'xl:grid-cols-5'
          }`}
        >
          {visible.map((product) => {
            const discountPct = getDiscountPercent(product.price, product.compareAtPrice);
            return (
              <article
                key={product.id}
                className="group flex flex-col justify-between overflow-hidden rounded-lg bg-white p-3 transition-transform duration-200 hover:-translate-y-0.5"
              >
                <button
                  type="button"
                  onClick={() => onSelectProduct(product)}
                  className="flex flex-1 flex-col text-right"
                >
                  <div className="mb-3 aspect-[4/3] w-full overflow-hidden rounded-md bg-[#f5f7fa]">
                    <ProductImage
                      src={product.image}
                      alt={product.name}
                      brandName={brandName}
                      logoUrl={logoUrl}
                      svgKind={product.svgKind}
                      className="transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                  <h3 className="line-clamp-2 min-h-[2.6rem] text-[13px] font-medium leading-snug text-[#071836]">
                    {product.name}
                  </h3>
                </button>

                <div className="mt-3 space-y-2 border-t border-[#f0f0f2] pt-2.5">
                  <div className="flex items-start justify-between gap-2">
                    {discountPct > 0 ? (
                      <span className="rounded-sm bg-[var(--color-accent)] px-1.5 py-0.5 text-[11px] font-bold tabular-nums text-white">
                        {toFaDigits(discountPct)}٪
                      </span>
                    ) : (
                      <span />
                    )}

                    <div className="text-left">
                      <p className="text-sm font-bold tabular-nums text-[#071836]">
                        {formatNumberPlain(product.price)}
                        <span className="mr-1 text-[10px] font-medium text-[#4c5870]">تومان</span>
                      </p>
                      {product.compareAtPrice && product.compareAtPrice > product.price && (
                        <p className="text-[11px] tabular-nums text-[#748096] line-through">
                          {formatNumberPlain(product.compareAtPrice)}
                        </p>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={product.stock <= 0}
                    onClick={() => onQuickAdd(product)}
                    className="flex h-8 w-full items-center justify-center gap-1 rounded-md border border-[var(--color-accent)]/25 bg-[var(--color-accent-soft)] text-[11px] font-semibold text-[var(--color-accent)] transition-colors hover:bg-[var(--color-accent)] hover:text-white disabled:cursor-not-allowed disabled:border-[#e2e6ef] disabled:bg-[#f5f7fa] disabled:text-[#748096]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>{product.stock > 0 ? 'افزودن به سبد' : 'ناموجود'}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
