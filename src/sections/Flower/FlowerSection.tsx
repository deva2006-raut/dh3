import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Flower2, Heart, RotateCcw } from 'lucide-react';
import { SectionWrapper } from '../../components/SectionWrapper';
import { useLanguage } from '../../hooks/useLanguage';

const PETAL_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];

export const FlowerSection: React.FC = () => {
  const { t } = useLanguage();
  const shouldReduceMotion = useReducedMotion();
  const [bloomed, setBloomed] = useState(false);

  return (
    <SectionWrapper
      id="flower"
      className="overflow-hidden bg-gradient-to-b from-cream via-soft-pink/40 to-cream"
    >
      <div className="mx-auto max-w-xl text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3.5 py-1 text-xs font-medium text-deep-rose shadow-sm">
          <Flower2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.sections.flower.eyebrow}</span>
        </span>
        <h2 className="mt-3 font-serif-display text-3xl font-semibold text-ink-rose sm:text-4xl">
          {t.sections.flower.heading} 🌷
        </h2>

        <div className="relative mt-10 flex flex-col items-center justify-center">
          {/* Particle hearts when bloomed */}
          <AnimatePresence>
            {bloomed && !shouldReduceMotion && (
              <div aria-hidden="true" className="pointer-events-none absolute inset-0">
                {[
                  { x: -75, y: -65, delay: 0.1 },
                  { x: 78, y: -58, delay: 0.22 },
                  { x: -45, y: -105, delay: 0.35 },
                  { x: 50, y: -100, delay: 0.45 },
                ].map((pos, idx) => (
                  <motion.span
                    key={idx}
                    initial={{ opacity: 0, scale: 0.3, x: 0, y: 0 }}
                    animate={{ opacity: [0, 1, 0], scale: [0.4, 1.1, 0.8], x: pos.x, y: pos.y }}
                    transition={{ duration: 2.2, delay: pos.delay }}
                    className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-deep-rose"
                  >
                    <Heart className="h-4 w-4 fill-blush" />
                  </motion.span>
                ))}
              </div>
            )}
          </AnimatePresence>

          {/* Interactive Flower Button */}
          <button
            type="button"
            onClick={() => setBloomed(true)}
            aria-pressed={bloomed}
            aria-label={t.sections.flower.tapPrompt}
            className="group relative flex h-56 w-56 items-center justify-center rounded-full bg-white/65 shadow-rose-soft ring-1 ring-blush/60 transition hover:shadow-rose-glow focus:outline-none sm:h-64 sm:w-64"
          >
            <svg
              viewBox="0 0 200 220"
              className="h-48 w-48 overflow-visible sm:h-52 sm:w-52"
              aria-hidden="true"
            >
              {/* Stem & leaves */}
              <path
                d="M100 105 C100 140 98 172 100 205"
                stroke="#7FA886"
                strokeWidth="4.5"
                strokeLinecap="round"
                fill="none"
              />
              <motion.path
                d="M100 165 C80 154 68 158 66 172 C80 176 92 174 100 165 Z"
                fill="#9BC2A1"
                animate={{ scale: bloomed ? 1.05 : 0.96 }}
                transition={{ duration: 0.7 }}
              />
              <motion.path
                d="M100 150 C120 139 132 143 134 157 C120 161 108 159 100 150 Z"
                fill="#88B48F"
                animate={{ scale: bloomed ? 1.05 : 0.96 }}
                transition={{ duration: 0.7 }}
              />

              {/* Outer petals */}
              <g transform="translate(100, 92)">
                {PETAL_ANGLES.map((angle, i) => (
                  <motion.g
                    key={angle}
                    initial={false}
                    animate={{
                      rotate: bloomed ? angle : (i % 2 === 0 ? -12 : 12),
                      scale: bloomed ? 1 : 0.56,
                      opacity: bloomed ? 0.92 : 0.65,
                    }}
                    transition={{
                      duration: 0.95,
                      delay: bloomed ? i * 0.045 : 0,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  >
                    <ellipse
                      cx="0"
                      cy="-32"
                      rx="18"
                      ry="30"
                      fill={i % 2 === 0 ? '#F7C9D4' : '#FCE4EC'}
                      stroke="#E59AB0"
                      strokeWidth="1.2"
                    />
                  </motion.g>
                ))}

                {/* Inner petals */}
                {[22.5, 112.5, 202.5, 292.5].map((angle, i) => (
                  <motion.g
                    key={`inner-${angle}`}
                    initial={false}
                    animate={{
                      rotate: bloomed ? angle : 0,
                      scale: bloomed ? 0.95 : 0.45,
                      opacity: bloomed ? 1 : 0.8,
                    }}
                    transition={{
                      duration: 0.85,
                      delay: bloomed ? 0.15 + i * 0.05 : 0,
                      ease: 'easeOut',
                    }}
                  >
                    <ellipse
                      cx="0"
                      cy="-20"
                      rx="13"
                      ry="21"
                      fill="#DCD4F5"
                      stroke="#C2B3EA"
                      strokeWidth="1"
                    />
                  </motion.g>
                ))}

                {/* Golden warm center */}
                <motion.circle
                  cx="0"
                  cy="0"
                  r={bloomed ? 13 : 8}
                  fill="#FDE2A6"
                  stroke="#E8BC66"
                  strokeWidth="1.5"
                  animate={{ scale: bloomed ? [1, 1.12, 1] : 1 }}
                  transition={{ duration: 0.6 }}
                />
              </g>
            </svg>
          </button>

          <AnimatePresence mode="wait">
            {!bloomed ? (
              <motion.p
                key="tap-prompt"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="mt-6 text-sm font-medium text-deep-rose"
              >
                {t.sections.flower.tapPrompt}
              </motion.p>
            ) : (
              <motion.div
                key="bloom-message"
                initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45 }}
                className="mt-6 space-y-3"
              >
                <p className="font-handwriting text-3xl text-ink-rose">
                  {t.sections.flower.message}
                </p>
                <p className="mx-auto max-w-sm text-sm text-soft-text">
                  {t.sections.flower.subMessage}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setBloomed(false);
                    window.setTimeout(() => setBloomed(true), 240);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-blush bg-white/85 px-4 py-1.5 text-xs font-semibold text-deep-rose transition hover:bg-soft-pink"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>{t.sections.flower.bloomedButton}</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </SectionWrapper>
  );
};
