import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Heart, Sparkles } from 'lucide-react';
import { PhotoFrame } from '../../components/PhotoFrame';
import { SectionWrapper } from '../../components/SectionWrapper';
import { useLanguage } from '../../hooks/useLanguage';

export const SpecialPhotoSection: React.FC = () => {
  const { t } = useLanguage();
  const shouldReduceMotion = useReducedMotion();

  return (
    <SectionWrapper id="special-photo" className="overflow-hidden bg-cream">
      {/* Subtle decorative backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-soft-pink/75 blur-3xl sm:h-[28rem] sm:w-[28rem]"
      />

      <div className="text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-soft-pink/80 px-3.5 py-1 text-xs font-medium text-deep-rose">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.sections.specialPhoto.eyebrow}</span>
        </span>
        <h2 className="mt-3 font-serif-display text-3xl font-semibold text-ink-rose sm:text-4xl">
          {t.sections.specialPhoto.heading}
        </h2>
      </div>

      <div className="relative mx-auto mt-10 max-w-xs sm:max-w-sm">
        {/* Tiny subtle floating hearts */}
        {!shouldReduceMotion && (
          <>
            <motion.span
              aria-hidden="true"
              animate={{ y: [0, -10, 0], opacity: [0.55, 0.9, 0.55] }}
              transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute -left-4 top-10 z-10 text-deep-rose/70"
            >
              <Heart className="h-5 w-5 fill-blush" />
            </motion.span>
            <motion.span
              aria-hidden="true"
              animate={{ y: [0, -12, 0], opacity: [0.45, 0.85, 0.45] }}
              transition={{ duration: 4.4, delay: 1, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute -right-3 bottom-16 z-10 text-deep-rose/70"
            >
              <Heart className="h-4 w-4 fill-lavender" />
            </motion.span>
          </>
        )}

        {/* Polaroid frame */}
        <motion.figure
          animate={shouldReduceMotion ? undefined : { y: [0, -6, 0] }}
          transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
          className="relative rounded-[26px] border border-white/95 bg-white p-4 pb-6 shadow-polaroid ring-4 ring-soft-pink/60 sm:p-5 sm:pb-7"
        >
          <PhotoFrame
            alt={t.sections.specialPhoto.caption}
            aspectClassName="aspect-[4/5]"
            priority
          />

          <figcaption className="mt-5 text-center">
            <p className="font-handwriting text-2xl text-ink-rose sm:text-[26px]">
              {t.sections.specialPhoto.caption}
            </p>
            <p className="mt-1.5 text-xs tracking-wide text-soft-text/75">
              {t.sections.specialPhoto.frameNote}
            </p>
          </figcaption>
        </motion.figure>
      </div>
    </SectionWrapper>
  );
};
