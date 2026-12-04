import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUp, Flower2, Heart } from 'lucide-react';
import { AmbientParticles } from '../../components/AmbientParticles';
import { PhotoFrame } from '../../components/PhotoFrame';
import { SectionWrapper } from '../../components/SectionWrapper';
import { siteConfig } from '../../config/siteConfig';
import { useLanguage } from '../../hooks/useLanguage';

export const FinalWordsSection: React.FC = () => {
  const { t } = useLanguage();
  const shouldReduceMotion = useReducedMotion();

  const scrollToLetter = () => {
    const letterEl = document.getElementById('love-letter');
    if (letterEl) {
      letterEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <SectionWrapper
      id="final-words"
      className="overflow-hidden bg-gradient-to-b from-cream via-soft-pink/55 to-lavender/45 pb-28"
    >
      <AmbientParticles variant="petals" count={6} />

      <div className="relative z-10 mx-auto max-w-2xl text-center">
        <div className="mx-auto mb-5 flex items-center justify-center gap-3">
          <motion.span
            animate={shouldReduceMotion ? undefined : { scale: [1, 1.12, 1] }}
            transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
            className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-deep-rose shadow-rose-glow"
          >
            <Heart className="h-6 w-6 fill-blush" aria-hidden="true" />
          </motion.span>
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/80 text-deep-rose shadow-sm">
            <Flower2 className="h-5 w-5" aria-hidden="true" />
          </span>
        </div>

        <span className="inline-block text-xs font-semibold uppercase tracking-widest text-deep-rose/80">
          {t.sections.finalWords.eyebrow}
        </span>
        <h2 className="mt-2 font-serif-display text-3xl font-semibold text-ink-rose sm:text-5xl">
          {t.sections.finalWords.heading}
        </h2>

        {/* Subtle framed photograph */}
        <div className="mx-auto mt-8 w-36 rounded-full border-4 border-white/95 bg-white p-1.5 shadow-rose-soft sm:w-44">
          <PhotoFrame
            alt={t.sections.specialPhoto.caption}
            aspectClassName="aspect-square"
            imgClassName="rounded-full"
          />
        </div>

        <div className="glass-card-warm mt-8 rounded-3xl p-7 shadow-rose-soft sm:p-10">
          {siteConfig.finalWordsOverride ? (
            <p className="whitespace-pre-line font-serif-display text-xl leading-relaxed text-ink-rose sm:text-2xl">
              {siteConfig.finalWordsOverride}
            </p>
          ) : (
            <div className="space-y-4 font-serif-display text-xl leading-relaxed text-ink-rose sm:text-2xl">
              {t.sections.finalWords.lines.map((line, i) => (
                <p key={i}>{line}</p>
              ))}
            </div>
          )}

          <div className="mt-7 border-t border-blush/40 pt-5">
            <p className="text-sm text-soft-text">{t.sections.finalWords.closing}</p>
            <p className="mt-1 font-handwriting text-3xl text-deep-rose">
              {t.sections.finalWords.signature}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={scrollToLetter}
          className="mt-8 inline-flex min-h-[48px] items-center gap-2 rounded-full border border-blush bg-white/90 px-7 py-3 text-sm font-semibold text-deep-rose shadow-sm transition hover:bg-soft-pink active:scale-[0.98]"
        >
          <ArrowUp className="h-4 w-4" aria-hidden="true" />
          <span>{t.sections.finalWords.readAgainButton}</span>
        </button>
      </div>
    </SectionWrapper>
  );
};
