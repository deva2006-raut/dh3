import React, { useState } from 'react';
import { Heart } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import { useLanguage } from '../hooks/useLanguage';

interface PhotoFrameProps {
  src?: string;
  alt?: string;
  aspectClassName?: string;
  imgClassName?: string;
  priority?: boolean;
}

export const PhotoFrame: React.FC<PhotoFrameProps> = ({
  src = siteConfig.mainPhoto.src,
  alt = siteConfig.mainPhoto.fallbackAlt,
  aspectClassName = 'aspect-[4/5]',
  imgClassName = '',
  priority = false,
}) => {
  const { t } = useLanguage();
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl bg-soft-pink/60 ${aspectClassName}`}
    >
      {!loaded && !failed && (
        <div
          aria-hidden="true"
          className="absolute inset-0 animate-pulse bg-gradient-to-br from-soft-pink via-cream to-lavender/40"
        />
      )}

      {!failed ? (
        <img
          src={src}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={`h-full w-full object-cover object-center transition-opacity duration-500 ${
            loaded ? 'opacity-100' : 'opacity-0'
          } ${imgClassName}`}
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-white/80 text-deep-rose shadow-sm">
            <Heart className="h-6 w-6 fill-blush/60" />
          </div>
          <p className="font-serif-display text-lg font-semibold text-ink-rose">
            {t.sections.specialPhoto.fallbackTitle}
          </p>
          <p className="mt-1 max-w-xs text-xs text-soft-text">
            {t.sections.specialPhoto.fallbackText}
          </p>
        </div>
      )}
    </div>
  );
};
