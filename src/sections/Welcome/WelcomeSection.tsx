import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Heart, MailOpen, Sparkles } from 'lucide-react';
import { AmbientParticles } from '../../components/AmbientParticles';
import { useLanguage } from '../../hooks/useLanguage';
import { useMusicPlayer } from '../../hooks/useMusicPlayer';

export const WelcomeSection: React.FC = () => {
  const { t } = useLanguage();
  const { startFromWelcome } = useMusicPlayer();
  const shouldReduceMotion = useReducedMotion();
  const [opening, setOpening] = useState(false);

  const handleOpenHeart = () => {
    setOpening(true);
    startFromWelcome();

    const target = document.getElementById('special-photo');
    window.setTimeout(() => {
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      setOpening(false);
    }, shouldReduceMotion ? 100 : 520);
  };

  return (
    <section
      id="welcome"
      className="relative flex min-h-[calc(100vh-4rem)] flex-col items-center justify-center overflow-hidden bg-dreamy-gradient px-4 py-16 text-center"
    >
      <AmbientParticles variant="petals" count={7} />
      <AmbientParticles variant="hearts" count={4} />

      {/* Soft glowing aura behind envelope */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute h-72 w-72 rounded-full bg-blush/45 blur-3xl sm:h-96 sm:w-96"
      />

      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.75, ease: 'easeOut' }}
        className="relative z-10 flex max-w-xl flex-col items-center"
      >
        <span className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white/70 px-4 py-1.5 text-xs font-medium tracking-wide text-deep-rose shadow-sm backdrop-blur-md">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.sections.welcome.eyebrow}</span>
        </span>

        {/* Center animated envelope */}
        <motion.div
          animate={
            opening
              ? { scale: 1.08, y: -8 }
              : shouldReduceMotion
                ? undefined
                : { y: [0, -6, 0] }
          }
          transition={
            opening
              ? { duration: 0.35 }
              : { duration: 4.5, repeat: Infinity, ease: 'easeInOut' }
          }
          className="relative my-5 flex h-28 w-36 items-center justify-center rounded-3xl border border-white/90 bg-gradient-to-br from-white via-soft-pink to-lavender/60 shadow-rose-glow sm:h-32 sm:w-44"
        >
          <motion.div
            animate={opening ? { rotateX: 165, y: -6 } : { rotateX: 0, y: 0 }}
            transition={{ duration: 0.45 }}
            className="flex flex-col items-center justify-center"
          >
            <MailOpen className="h-11 w-11 text-deep-rose sm:h-12 sm:w-12" aria-hidden="true" />
          </motion.div>
          <motion.div
            animate={shouldReduceMotion ? undefined : { scale: [1, 1.15, 1] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -bottom-3 flex h-8 w-8 items-center justify-center rounded-full bg-deep-rose text-white shadow-md"
          >
            <Heart className="h-4 w-4 fill-white" aria-hidden="true" />
          </motion.div>
        </motion.div>

        <h1 className="mt-4 font-serif-display text-4xl font-semibold leading-tight text-ink-rose sm:text-5xl md:text-6xl">
          {t.sections.welcome.heading}
        </h1>

        <p className="mt-4 max-w-md text-base leading-relaxed text-soft-text sm:text-lg">
          {t.sections.welcome.subtext}
        </p>

        <p className="mt-2 font-handwriting text-xl text-deep-rose/85">
          {t.meta.tagline}
        </p>

        <motion.button
          type="button"
          onClick={handleOpenHeart}
          whileHover={shouldReduceMotion ? undefined : { scale: 1.03 }}
          whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
          className="mt-8 inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-deep-rose via-[#c76482] to-[#b85c78] px-8 py-3.5 text-base font-semibold text-white shadow-rose-soft transition hover:brightness-105"
        >
          <span>{t.sections.welcome.button}</span>
        </motion.button>

        <p className="mt-3 text-xs text-soft-text/80">{t.sections.welcome.hint}</p>
      </motion.div>
    </section>
  );
};
