import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Heart, ShieldCheck } from 'lucide-react';
import { SectionWrapper } from '../../components/SectionWrapper';
import { useLanguage } from '../../hooks/useLanguage';

export const PromisesSection: React.FC = () => {
  const { t } = useLanguage();
  const shouldReduceMotion = useReducedMotion();

  const cardGradients = [
    'from-white to-soft-pink/60',
    'from-white to-lavender/45',
    'from-white to-blush/35',
    'from-white to-cream',
    'from-white to-soft-pink/50',
  ];

  return (
    <SectionWrapper id="promises" className="bg-cream">
      <div className="text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-soft-pink/80 px-3.5 py-1 text-xs font-medium text-deep-rose">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.sections.promises.eyebrow}</span>
        </span>
        <h2 className="mt-3 font-serif-display text-3xl font-semibold text-ink-rose sm:text-4xl">
          {t.sections.promises.heading}
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-soft-text sm:text-base">
          {t.sections.promises.subtitle}
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {t.sections.promises.items.map((promise, idx) => (
          <motion.article
            key={promise.number}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45, delay: idx * 0.07 }}
            whileHover={shouldReduceMotion ? undefined : { y: -4 }}
            className={`rounded-3xl border border-blush/55 bg-gradient-to-br p-6 shadow-rose-soft transition ${
              cardGradients[idx % cardGradients.length]
            } ${idx === 4 ? 'sm:col-span-2 lg:col-span-1' : ''}`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold tracking-widest text-deep-rose/75">
                {promise.number}
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-soft-pink text-deep-rose">
                <Heart className="h-4 w-4 fill-blush" aria-hidden="true" />
              </span>
            </div>

            <h3 className="mt-4 font-serif-display text-2xl font-semibold leading-snug text-ink-rose">
              {promise.text}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-soft-text">{promise.detail}</p>
          </motion.article>
        ))}
      </div>
    </SectionWrapper>
  );
};
