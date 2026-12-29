import { useState } from 'react';
import { Smartphone } from 'lucide-react';
import { SvgVisualKind } from '../types/store';
import { SvgAccessoryVisual } from './SvgAccessoryVisual';

interface ProductImageProps {
  src: string;
  alt: string;
  brandName: string;
  logoUrl?: string;
  svgKind?: SvgVisualKind;
  compact?: boolean;
  className?: string;
}

export function ProductImage({
  src,
  alt,
  brandName,
  logoUrl,
  svgKind,
  compact = false,
  className = '',
}: ProductImageProps) {
  const [failed, setFailed] = useState(false);

  if (svgKind && !src) {
    return <SvgAccessoryVisual kind={svgKind} brandName={brandName} logoUrl={logoUrl} compact={compact} />;
  }

  if (!src || failed) {
    if (svgKind) {
      return <SvgAccessoryVisual kind={svgKind} brandName={brandName} logoUrl={logoUrl} compact={compact} />;
    }
    return (
      <div
        className={`flex h-full w-full flex-col items-center justify-center gap-2 bg-[#f3f4f6] text-[#81858b] ${className}`}
        role="img"
        aria-label={alt}
      >
        <Smartphone className={compact ? 'h-4 w-4 stroke-[1.5]' : 'h-7 w-7 stroke-[1.4]'} />
        {!compact && (
          <span className="max-w-[80%] truncate px-2 text-center text-xs font-medium text-[#5b616e]">
            {alt}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`h-full w-full object-cover ${className}`}
      loading="lazy"
    />
  );
}
