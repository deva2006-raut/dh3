import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, Lock, Menu, X } from 'lucide-react';
import { LanguageSelector } from './LanguageSelector';
import { useLanguage } from '../hooks/useLanguage';
import { useVisitorAuth } from '../hooks/useVisitorAuth';

export const TopNav: React.FC = () => {
  const { t } = useLanguage();
  const { lockSession } = useVisitorAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const chapterLinks = [
    { id: 'welcome', label: '01 · ' + t.sections.welcome.eyebrow },
    { id: 'special-photo', label: '02 · ' + t.sections.specialPhoto.heading },
    { id: 'our-song', label: '03 · ' + t.sections.ourSong.heading },
    { id: 'love-letter', label: '04 · ' + t.sections.loveLetter.heading },
    { id: 'memories', label: '05 · ' + t.sections.memories.heading },
    { id: 'reflection', label: '06 · ' + t.sections.reflection.heading },
    { id: 'flower', label: '07 · ' + t.sections.flower.heading },
    { id: 'open-when', label: '08 · ' + t.sections.openWhen.heading },
    { id: 'surprise', label: '09 · ' + t.sections.surprise.heading },
    { id: 'promises', label: '10 · ' + t.sections.promises.heading },
    { id: 'couple-quiz', label: '11 · ' + t.sections.quiz.heading },
    { id: 'future-dreams', label: '12 · ' + t.sections.futureDreams.heading },
    { id: 'countdown', label: '13 · ' + t.sections.countdown.heading },
    { id: 'forgiveness', label: '14 · ' + t.sections.forgiveness.heading },
    { id: 'final-words', label: '15 · ' + t.sections.finalWords.heading },
  ];

  const scrollTo = (id: string) => {
    setMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-white/60 bg-cream/80 backdrop-blur-lg">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-2.5 sm:px-6">
        <a
          href="#welcome"
          onClick={(e) => {
            e.preventDefault();
            scrollTo('welcome');
          }}
          className="flex items-center gap-2 text-ink-rose"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-soft-pink text-deep-rose shadow-sm">
            <Heart className="h-4 w-4 fill-blush" />
          </span>
          <span className="font-serif-display text-lg font-semibold tracking-tight sm:text-xl">
            {t.meta.siteName}
          </span>
        </a>

        <div className="flex items-center gap-2">
          <LanguageSelector compact className="hidden md:inline-flex" />

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-label={t.nav.chapters}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-blush/60 bg-white/80 px-3 py-1.5 text-xs font-medium text-ink-rose shadow-sm transition hover:bg-soft-pink/70"
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            <span>{t.nav.chapters}</span>
          </button>

          <button
            type="button"
            onClick={lockSession}
            title={t.nav.lockSite}
            aria-label={t.nav.lockSite}
            className="inline-flex min-h-[38px] items-center gap-1 rounded-full border border-blush/50 bg-white/75 px-2.5 py-1.5 text-xs font-medium text-soft-text transition hover:bg-soft-pink hover:text-deep-rose"
          >
            <Lock className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{t.nav.lockSite}</span>
          </button>
        </div>
      </div>

      {/* Mobile language bar */}
      <div className="flex justify-center border-t border-blush/30 bg-cream/70 px-4 py-1.5 md:hidden">
        <LanguageSelector compact />
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-t border-blush/40 bg-cream/95 backdrop-blur-xl"
          >
            <div className="mx-auto grid max-h-[65vh] max-w-5xl grid-cols-1 gap-1.5 overflow-y-auto px-4 py-4 sm:grid-cols-3 md:grid-cols-5">
              {chapterLinks.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollTo(item.id)}
                  className="truncate rounded-xl px-3 py-2 text-left text-xs font-medium text-soft-text transition hover:bg-soft-pink/70 hover:text-deep-rose"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
};
