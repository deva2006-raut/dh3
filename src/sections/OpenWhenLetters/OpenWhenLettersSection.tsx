import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Heart, Mail, MailOpen, X } from 'lucide-react';
import { SectionWrapper } from '../../components/SectionWrapper';
import { useLanguage } from '../../hooks/useLanguage';

export const OpenWhenLettersSection: React.FC = () => {
  const { t } = useLanguage();
  const shouldReduceMotion = useReducedMotion();
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({});

  const toggleEnvelope = (id: string) => {
    setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const accentClasses: Record<string, string> = {
    blush: 'from-soft-pink via-white to-blush/40 border-blush/70',
    lavender: 'from-lavender/45 via-white to-soft-pink/40 border-lavender',
    cream: 'from-cream via-white to-soft-pink/45 border-blush/60',
    rose: 'from-blush/40 via-white to-lavender/35 border-deep-rose/30',
  };

  return (
    <SectionWrapper id="open-when" className="bg-cream">
      <div className="text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-soft-pink/80 px-3.5 py-1 text-xs font-medium text-deep-rose">
          <Mail className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.sections.openWhen.eyebrow}</span>
        </span>
        <h2 className="mt-3 font-serif-display text-3xl font-semibold text-ink-rose sm:text-4xl">
          {t.sections.openWhen.heading} 💗
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-soft-text sm:text-base">
          {t.sections.openWhen.subtitle}
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2">
        {t.sections.openWhen.envelopes.map((env) => {
          const isOpen = Boolean(openIds[env.id]);
          const bgStyle = accentClasses[env.accent] || accentClasses.blush;

          return (
            <motion.div
              key={env.id}
              layout
              className={`rounded-3xl border bg-gradient-to-br p-6 shadow-rose-soft transition ${bgStyle}`}
            >
              <button
                type="button"
                onClick={() => toggleEnvelope(env.id)}
                aria-expanded={isOpen}
                className="flex w-full items-start justify-between gap-4 text-left focus:outline-none"
              >
                <div className="flex items-start gap-3.5">
                  <span className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white text-deep-rose shadow-sm">
                    {isOpen ? (
                      <MailOpen className="h-5 w-5" aria-hidden="true" />
                    ) : (
                      <Mail className="h-5 w-5" aria-hidden="true" />
                    )}
                  </span>
                  <div>
                    <h3 className="font-serif-display text-xl font-semibold text-ink-rose sm:text-2xl">
                      {env.label}
                    </h3>
                    <span className="mt-1 inline-block text-xs font-medium text-deep-rose">
                      {isOpen ? t.sections.openWhen.tapToClose : t.sections.openWhen.tapToOpen}
                    </span>
                  </div>
                </div>

                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/85 text-deep-rose shadow-sm">
                  {isOpen ? (
                    <X className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Heart className="h-4 w-4 fill-blush" aria-hidden="true" />
                  )}
                </span>
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={shouldReduceMotion ? false : { opacity: 0, height: 0, y: -6 }}
                    animate={{ opacity: 1, height: 'auto', y: 0 }}
                    exit={{ opacity: 0, height: 0, y: -6 }}
                    transition={{ duration: 0.35, ease: 'easeOut' }}
                    className="overflow-hidden"
                  >
                    <div className="paper-texture mt-5 rounded-2xl border border-blush/50 p-5 text-sm leading-relaxed text-ink-rose shadow-inner sm:text-[15px]">
                      {env.message}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>
    </SectionWrapper>
  );
};
