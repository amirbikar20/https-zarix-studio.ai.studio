import { ArrowLeft } from 'lucide-react';
import { CustomSection, CustomSectionTheme } from '../types/store';
import { safeCtaUrl, safeImageSrc } from '../utils/security';

interface CustomSectionRendererProps {
  section: CustomSection;
  onNavigateAnchor: (anchor: string) => void;
}

const THEME_CLASSES: Record<CustomSectionTheme, {
  container: string;
  kicker: string;
  title: string;
  body: string;
  cta: string;
  cardBg: string;
}> = {
  white: {
    container: 'border border-[#e4e5e9] bg-white text-[#071836]',
    kicker: 'text-[var(--color-accent)]',
    title: 'text-[#071836]',
    body: 'text-[#4c5870]',
    cta: 'bg-[var(--color-accent)] text-white hover:opacity-90',
    cardBg: 'border border-[#e2e6ef] bg-[#f7f9fc]',
  },
  soft: {
    container: 'border border-[#dce6f7] bg-[#f3f7fe] text-[#071836]',
    kicker: 'text-[var(--color-accent)]',
    title: 'text-[#071836]',
    body: 'text-[#4c5870]',
    cta: 'bg-[var(--color-accent)] text-white hover:opacity-90',
    cardBg: 'border border-[#dce6f7] bg-white',
  },
  dark: {
    container: 'bg-[#071836] text-white',
    kicker: 'text-[#7ab3ff]',
    title: 'text-white',
    body: 'text-white/80',
    cta: 'bg-white text-[#071836] hover:bg-[#f2f4f8]',
    cardBg: 'border border-white/15 bg-white/10',
  },
  accent: {
    container: 'bg-[var(--color-accent)] text-white',
    kicker: 'text-white/85',
    title: 'text-white',
    body: 'text-white/90',
    cta: 'bg-white text-[#071836] hover:bg-[#f2f4f8]',
    cardBg: 'border border-white/20 bg-white/10',
  },
};

export function CustomSectionRenderer({
  section,
  onNavigateAnchor,
}: CustomSectionRendererProps) {
  const theme = THEME_CLASSES[section.theme] ?? THEME_CLASSES.white;
  const imgSrc = safeImageSrc(section.imageUrl);
  const ctaHref = safeCtaUrl(section.ctaUrl);

  const renderCta = (label?: string, rawUrl?: string, className = '') => {
    const text = (label ?? '').trim();
    const href = safeCtaUrl(rawUrl);
    if (!text) return null;

    if (href.startsWith('#')) {
      return (
        <button
          type="button"
          onClick={() => onNavigateAnchor(href.slice(1))}
          className={`inline-flex h-10 items-center gap-1.5 rounded-lg px-5 text-xs font-semibold transition-opacity ${theme.cta} ${className}`}
        >
          <span>{text}</span>
          <ArrowLeft className="h-3.5 w-3.5" />
        </button>
      );
    }

    if (href) {
      return (
        <a
          href={href}
          target={href.startsWith('http') ? '_blank' : undefined}
          rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
          className={`inline-flex h-10 items-center gap-1.5 rounded-lg px-5 text-xs font-semibold transition-opacity ${theme.cta} ${className}`}
        >
          <span>{text}</span>
          <ArrowLeft className="h-3.5 w-3.5" />
        </a>
      );
    }

    return null;
  };

  if (section.layout === 'banner') {
    return (
      <section className={`relative overflow-hidden rounded-2xl ${theme.container}`}>
        {imgSrc && (
          <>
            <img
              src={imgSrc}
              alt={section.title}
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-l from-[#071836]/85 via-[#071836]/55 to-[#071836]/25" />
          </>
        )}
        <div className="relative z-10 flex min-h-[200px] flex-col items-start justify-center gap-3 px-6 py-10 sm:px-10 md:min-h-[240px]">
          {section.kicker && (
            <p
              className={`text-xs font-semibold ${imgSrc ? 'text-[#9ec5ff]' : theme.kicker}`}
            >
              {section.kicker}
            </p>
          )}
          <h2
            className={`max-w-2xl text-2xl font-bold leading-snug sm:text-3xl ${imgSrc ? 'text-white' : theme.title}`}
          >
            {section.title}
          </h2>
          {section.body && (
            <p
              className={`max-w-xl text-sm leading-7 ${imgSrc ? 'text-white/90' : theme.body}`}
            >
              {section.body}
            </p>
          )}
          {renderCta(
            section.ctaLabel,
            ctaHref || section.ctaUrl,
            imgSrc ? 'mt-2 !bg-white !text-[#071836]' : 'mt-2',
          )}
        </div>
      </section>
    );
  }

  if (section.layout === 'image-text') {
    const isLeft = section.imagePosition === 'left';
    return (
      <section className={`overflow-hidden rounded-2xl ${theme.container}`}>
        <div className="grid grid-cols-1 items-stretch md:grid-cols-12">
          <div
            className={`flex flex-col justify-center gap-3 p-6 sm:p-8 lg:p-10 md:col-span-6 ${
              isLeft ? 'md:order-2' : 'md:order-1'
            }`}
          >
            {section.kicker && (
              <p className={`text-xs font-semibold ${theme.kicker}`}>{section.kicker}</p>
            )}
            <h2 className={`text-2xl font-bold leading-snug ${theme.title}`}>{section.title}</h2>
            {section.body && (
              <p className={`whitespace-pre-line text-sm leading-7 ${theme.body}`}>
                {section.body}
              </p>
            )}
            {(section.ctaLabel ?? '').trim() && (
              <div className="pt-2">{renderCta(section.ctaLabel, section.ctaUrl)}</div>
            )}
          </div>
          <div
            className={`relative min-h-[220px] bg-[#eef2f8] md:col-span-6 md:min-h-[300px] ${
              isLeft ? 'md:order-1' : 'md:order-2'
            }`}
          >
            {imgSrc ? (
              <img
                src={imgSrc}
                alt={section.title}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full min-h-[220px] items-center justify-center text-xs text-[#748096]">
                هنوز تصویری انتخاب نشده است
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }

  if (section.layout === 'cards') {
    const cards = (section.cards ?? []).slice(0, 6);
    const gridCols =
      cards.length <= 2
        ? 'sm:grid-cols-2'
        : cards.length === 4
          ? 'sm:grid-cols-2 lg:grid-cols-4'
          : 'sm:grid-cols-2 lg:grid-cols-3';

    return (
      <section className={`rounded-2xl p-6 sm:p-8 ${theme.container}`}>
        <div className="mb-6 flex flex-col gap-1.5 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            {section.kicker && (
              <p className={`text-xs font-semibold ${theme.kicker}`}>{section.kicker}</p>
            )}
            <h2 className={`text-xl font-bold sm:text-2xl ${theme.title}`}>{section.title}</h2>
            {section.body && (
              <p className={`max-w-2xl text-xs leading-6 sm:text-sm ${theme.body}`}>
                {section.body}
              </p>
            )}
          </div>
          {renderCta(section.ctaLabel, section.ctaUrl, 'shrink-0 self-start sm:self-auto')}
        </div>

        <div className={`grid grid-cols-1 gap-4 ${gridCols}`}>
          {cards.map((card) => {
            const cardImg = safeImageSrc(card.imageUrl);
            const cardLink = safeCtaUrl(card.linkUrl);
            const inner = (
              <div className={`flex h-full flex-col overflow-hidden rounded-xl transition-shadow hover:shadow-md ${theme.cardBg}`}>
                {cardImg && (
                  <div className="aspect-[16/10] w-full overflow-hidden bg-[#eef2f8]">
                    <img
                      src={cardImg}
                      alt={card.title}
                      className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                    />
                  </div>
                )}
                <div className="flex flex-1 flex-col gap-1.5 p-4">
                  <h3 className={`text-sm font-bold ${theme.title}`}>{card.title}</h3>
                  {card.subtitle && (
                    <p className={`text-xs leading-6 ${theme.body}`}>{card.subtitle}</p>
                  )}
                </div>
              </div>
            );

            if (cardLink.startsWith('#')) {
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => onNavigateAnchor(cardLink.slice(1))}
                  className="text-right"
                >
                  {inner}
                </button>
              );
            }
            if (cardLink) {
              return (
                <a
                  key={card.id}
                  href={cardLink}
                  target={cardLink.startsWith('http') ? '_blank' : undefined}
                  rel={cardLink.startsWith('http') ? 'noopener noreferrer' : undefined}
                >
                  {inner}
                </a>
              );
            }
            return <div key={card.id}>{inner}</div>;
          })}
        </div>
      </section>
    );
  }

  // 'text' layout
  return (
    <section className={`rounded-2xl px-6 py-8 sm:px-10 sm:py-10 ${theme.container}`}>
      <div className="mx-auto max-w-3xl space-y-3 text-center">
        {section.kicker && (
          <p className={`text-xs font-semibold ${theme.kicker}`}>{section.kicker}</p>
        )}
        <h2 className={`text-2xl font-bold leading-snug ${theme.title}`}>{section.title}</h2>
        {section.body && (
          <p className={`whitespace-pre-line text-sm leading-7 ${theme.body}`}>{section.body}</p>
        )}
        {(section.ctaLabel ?? '').trim() && (
          <div className="pt-2">{renderCta(section.ctaLabel, section.ctaUrl)}</div>
        )}
      </div>
    </section>
  );
}
