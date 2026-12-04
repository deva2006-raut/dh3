import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { MoonStar, Sparkles } from 'lucide-react';
import { SectionWrapper } from '../../components/SectionWrapper';
import { useLanguage } from '../../hooks/useLanguage';

const STARS = [
  { top: '12%', left: '10%', size: 3, delay: 0 },
  { top: '24%', left: '84%', size: 2.5, delay: 0.8 },
  { top: '42%', left: '16%', size: 2, delay: 1.4 },
  { top: '60%', left: '90%', size: 3, delay: 0.4 },
  { top: '78%', left: '12%', size: 2.5, delay: 1.8 },
  { top: '18%', left: '54%', size: 2, delay: 1.1 },
  { top: '85%', left: '72%', size: 2.5, delay: 0.6 },
];

export const FutureDreamsSection: React.FC = () => {
  const { t } = useLanguage();
  const shouldReduceMotion = useReducedMotion();

  return (
    <SectionWrapper
      id="future-dreams"
      className="overflow-hidden bg-gradient-to-b from-[#2A2238] via-[#3A2D4F] to-[#281F36] text-cream"
    >
      {/* Twinkling pastel stars */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {STARS.map((star, idx) => (
          <motion.span
            key={idx}
            style={{ top: star.top, left: star.left, width: star.size * 2, height: star.size * 2 }}
            animate={
              shouldReduceMotion
                ? undefined
                : { opacity: [0.35, 1, 0.35], scale: [0.9, 1.25, 0.9] }
            }
            transition={{ duration: 3.2, delay: star.delay, repeat: Infinity }}
            className="absolute rounded-full bg-blush shadow-[0_0_12px_rgba(247,201,212,0.85)]"
          />
        ))}
      </div>

      <div className="relative z-10 text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-lavender/35 bg-white/10 px-3.5 py-1 text-xs font-medium text-blush backdrop-blur-md">
          <MoonStar className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.sections.futureDreams.eyebrow}</span>
        </span>
        <h2 className="mt-3 font-serif-display text-3xl font-semibold text-white sm:text-4xl">
          {t.sections.futureDreams.heading} ✨
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-lavender/90 sm:text-base">
          {t.sections.futureDreams.subtitle}
        </p>
      </div>

      <div className="relative z-10 mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {t.sections.futureDreams.cards.map((card, idx) => (
          <motion.article
            key={idx}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, delay: idx * 0.07 }}
            className={`rounded-3xl border border-white/15 bg-white/10 p-6 backdrop-blur-md transition hover:border-blush/45 hover:bg-white/[0.14] ${
              idx === 4 ? 'sm:col-span-2 lg:col-span-1' : ''
            }`}
          >
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blush">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{card.category}</span>
            </div>
            <h3 className="mt-3 font-serif-display text-2xl font-semibold text-white">
              {card.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-lavender/85">{card.note}</p>
          </motion.article>
        ))}
      </div>

      <p className="relative z-10 mt-8 text-center text-xs italic text-lavender/75">
        {t.sections.futureDreams.disclaimer}
      </p>
    </SectionWrapper>
  );
};
