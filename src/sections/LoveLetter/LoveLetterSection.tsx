import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Heart, Mail, MailOpen } from 'lucide-react';
import { LanguageSelector } from '../../components/LanguageSelector';
import { SectionWrapper } from '../../components/SectionWrapper';
import { useLanguage } from '../../hooks/useLanguage';

export const LoveLetterSection: React.FC = () => {
  const { t } = useLanguage();
  const shouldReduceMotion = useReducedMotion();
  const [isOpen, setIsOpen] = useState(true);

  return (
    <SectionWrapper id="love-letter" className="bg-cream">
      <div className="text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-soft-pink/80 px-3.5 py-1 text-xs font-medium text-deep-rose">
          <Mail className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.sections.loveLetter.eyebrow}</span>
        </span>
        <h2 className="mt-3 font-serif-display text-3xl font-semibold text-ink-rose sm:text-4xl">
          {t.sections.loveLetter.heading} 💌
        </h2>

        {/* Language switcher directly inside the letter section */}
        <div className="mt-5 flex justify-center">
          <LanguageSelector />
        </div>
      </div>

      <div className="mx-auto mt-10 max-w-2xl">
        <AnimatePresence mode="wait">
          {!isOpen ? (
            <motion.div
              key="sealed-envelope"
              initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.35 }}
              className="glass-card-warm mx-auto flex max-w-md flex-col items-center rounded-3xl p-8 text-center shadow-rose-soft sm:p-10"
            >
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-white text-deep-rose shadow-sm">
                <Mail className="h-9 w-9" aria-hidden="true" />
              </div>
              <p className="mt-5 font-serif-display text-2xl font-medium text-ink-rose">
                {t.sections.loveLetter.envelopePrompt}
              </p>
              <button
                type="button"
                onClick={() => setIsOpen(true)}
                className="mt-6 inline-flex min-h-[46px] items-center gap-2 rounded-full bg-deep-rose px-7 py-2.5 text-sm font-semibold text-white shadow-rose-soft transition hover:brightness-105"
              >
                <MailOpen className="h-4 w-4" />
                <span>{t.sections.loveLetter.envelopeOpenButton}</span>
              </button>
            </motion.div>
          ) : (
            <motion.article
              key="unfolded-letter"
              initial={shouldReduceMotion ? false : { opacity: 0, y: 24, scaleY: 0.94 }}
              animate={{ opacity: 1, y: 0, scaleY: 1 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, y: 16 }}
              transition={{ duration: 0.55, ease: 'easeOut' }}
              className="paper-texture relative origin-top rounded-3xl border border-blush/60 p-6 shadow-rose-soft sm:p-10 md:p-12"
            >
              {/* Wax seal accent */}
              <div
                aria-hidden="true"
                className="mx-auto mb-6 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-blush to-deep-rose text-white shadow-md"
              >
                <Heart className="h-5 w-5 fill-white" />
              </div>

              <div className="letter-lines space-y-5 text-base text-ink-rose sm:text-[17px]">
                <motion.p
                  initial={shouldReduceMotion ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.1, duration: 0.45 }}
                  className="font-handwriting text-2xl font-semibold text-deep-rose sm:text-3xl"
                >
                  {t.sections.loveLetter.greeting}
                </motion.p>

                {t.sections.loveLetter.paragraphs.map((paragraph, index) => (
                  <motion.p
                    key={index}
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.16 + index * 0.08, duration: 0.45 }}
                    className="leading-relaxed"
                  >
                    {paragraph}
                  </motion.p>
                ))}

                <motion.div
                  initial={shouldReduceMotion ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.6, duration: 0.45 }}
                  className="pt-4"
                >
                  <p className="font-handwriting text-2xl font-semibold text-deep-rose sm:text-3xl">
                    {t.sections.loveLetter.closing}
                  </p>
                  <p className="mt-1 font-serif-display text-base italic text-soft-text">
                    {t.sections.loveLetter.signature}
                  </p>
                </motion.div>
              </div>

              <div className="mt-8 flex justify-end border-t border-blush/35 pt-4">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="text-xs font-medium text-soft-text underline-offset-4 hover:text-deep-rose hover:underline"
                >
                  {t.sections.loveLetter.refoldButton}
                </button>
              </div>
            </motion.article>
          )}
        </AnimatePresence>
      </div>
    </SectionWrapper>
  );
};
