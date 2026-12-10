import { useEffect, useRef, useState } from 'react';
import { Layers } from 'lucide-react';
import { resolveAssetUrl } from '../utils/portfolio';

interface SafeImageProps {
  src: string;
  alt: string;
  fallbackTitle: string;
  fallbackSubtitle?: string;
  className?: string;
  loading?: 'eager' | 'lazy';
}

export function SafeImage({
  src,
  alt,
  fallbackTitle,
  fallbackSubtitle,
  className = '',
  loading = 'lazy',
}: SafeImageProps) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const resolvedSrc = resolveAssetUrl(src);

  useEffect(() => {
    setFailed(false);
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [resolvedSrc]);

  if (!resolvedSrc || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col justify-between bg-gradient-to-br from-slate-100 via-slate-50 to-blue-50/70 dark:from-[#151C2C] dark:via-[#111622] dark:to-[#162038] p-6 sm:p-8 ${className}`}
      >
        <div className="flex items-center justify-between text-slate-400 dark:text-slate-500">
          <Layers className="h-5 w-5" aria-hidden="true" />
          {fallbackSubtitle && (
            <span className="font-mono text-xs tracking-tight">{fallbackSubtitle}</span>
          )}
        </div>
        <div>
          <p className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 leading-snug">
            {fallbackTitle}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#151C2C] ${className}`}>
      <img
        ref={imgRef}
        src={resolvedSrc}
        alt={alt}
        loading={loading}
        decoding="async"
        referrerPolicy="no-referrer"
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        className={`h-full w-full object-cover transition-opacity duration-200 ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}
