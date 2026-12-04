import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Clock } from 'lucide-react';
import { SectionWrapper } from '../../components/SectionWrapper';
import { useLanguage } from '../../hooks/useLanguage';

export const ReflectionSection: React.FC = () => {
  const { t } = useLanguage();
  const shouldReduceMotion = useReducedMotion();

  return (
    <SectionWrapper id="reflection" className="bg-cream">
      <div className="text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-soft-pink/80 px-3.5 py-1 text-xs font-medium text-deep-rose">
          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.sections.reflection.eyebrow}</span>
        </span>
        <h2 className="mt-3 font-serif-display text-3xl font-semibold text-ink-rose sm:text-4xl">
          {t.sections.reflection.heading}
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-soft-text sm:text-base">
          {t.sections.reflection.subtitle}
        </p>
      </div>

      <div className="relative mx-auto mt-12 max-w-2xl">
        {/* Vertical timeline line */}
        <div
          aria-hidden="true"
          className="absolute bottom-4 left-5 top-4 w-0.5 bg-gradient-to-b from-blush via-lavender to-blush/30 sm:left-6"
        />

        <div className="space-y-6">
          {t.sections.reflection.timeline.map((item, idx) => (
            <motion.div
              key={item.step}
              initial={shouldReduceMotion ? false : { opacity: 0, x: -16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.45, delay: idx * 0.08 }}
              className="relative pl-14 sm:pl-16"
            >
              <span className="absolute left-0 top-1.5 flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-gradient-to-br from-soft-pink to-lavender text-xs font-bold text-deep-rose shadow-sm sm:h-12 sm:w-12">
                {item.step}
              </span>

              <div className="glass-card rounded-2xl p-5 sm:p-6">
                <h3 className="font-serif-display text-xl font-semibold text-ink-rose sm:text-2xl">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-soft-text sm:text-[15px]">
                  {item.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </SectionWrapper>
  );
};
