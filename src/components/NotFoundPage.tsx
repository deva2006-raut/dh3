import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Home } from 'lucide-react';
import { LanguageSelector } from './LanguageSelector';
import { useLanguage } from '../hooks/useLanguage';

export const NotFoundPage: React.FC = () => {
  const { t } = useLanguage();

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-dreamy-gradient px-4 py-12 text-center">
      <div className="mb-6">
        <LanguageSelector />
      </div>

      <div className="glass-card-warm max-w-md rounded-3xl p-8 shadow-rose-soft sm:p-10">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white text-deep-rose shadow-sm">
          <Heart className="h-6 w-6 fill-blush" aria-hidden="true" />
        </div>
        <p className="mt-4 text-xs font-bold tracking-widest text-deep-rose">
          {t.notFound.code}
        </p>
        <h1 className="mt-2 font-serif-display text-3xl font-semibold text-ink-rose">
          {t.notFound.title}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-soft-text">
          {t.notFound.body}
        </p>
        <Link
          to="/"
          className="mt-7 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-deep-rose px-6 py-2.5 text-sm font-semibold text-white shadow-rose-soft transition hover:brightness-105"
        >
          <Home className="h-4 w-4" aria-hidden="true" />
          <span>{t.notFound.homeButton}</span>
        </Link>
      </div>
    </main>
  );
};
