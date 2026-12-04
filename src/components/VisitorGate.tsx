import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Heart, KeyRound, Lock, Sparkles } from 'lucide-react';
import { AmbientParticles } from './AmbientParticles';
import { LanguageSelector } from './LanguageSelector';
import { useLanguage } from '../hooks/useLanguage';
import { useVisitorAuth } from '../hooks/useVisitorAuth';
import { verifyVisitorPassword } from '../services/visitorApi';

export const VisitorGate: React.FC = () => {
  const { t } = useLanguage();
  const { unlockWithSession } = useVisitorAuth();

  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!password.trim()) {
      setErrorMsg(t.gate.emptyError);
      return;
    }

    setSubmitting(true);
    const result = await verifyVisitorPassword(password);
    setSubmitting(false);

    if (result.ok && result.sessionToken && result.expiresAt) {
      setPassword('');
      unlockWithSession({
        token: result.sessionToken,
        expiresAt: result.expiresAt,
      });
      return;
    }

    switch (result.errorType) {
      case 'rate_limited':
        setErrorMsg(t.gate.rateLimitError);
        break;
      case 'config':
        setErrorMsg(t.gate.configError);
        break;
      case 'network':
        setErrorMsg(t.gate.networkError);
        break;
      default:
        setErrorMsg(t.gate.invalidError);
    }
  };

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-dreamy-gradient px-4 py-12">
      <AmbientParticles variant="petals" count={7} />

      <div className="relative z-10 mb-6 flex justify-center">
        <LanguageSelector />
      </div>

      <motion.section
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.55, ease: 'easeOut' }}
        className="glass-card-warm relative z-10 w-full max-w-md rounded-3xl p-7 text-center shadow-rose-soft sm:p-9"
      >
        <div className="mx-auto mb-4 inline-flex items-center gap-1.5 rounded-full border border-blush/70 bg-white/80 px-3 py-1 text-xs font-medium text-deep-rose">
          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.gate.badge}</span>
        </div>

        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-soft-pink to-lavender/80 text-deep-rose shadow-rose-glow">
          <Heart className="h-8 w-8 fill-blush" aria-hidden="true" />
        </div>

        <h1 className="font-serif-display text-3xl font-semibold text-ink-rose sm:text-4xl">
          {t.gate.title}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-soft-text sm:text-base">
          {t.gate.subtitle}
        </p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4 text-left" noValidate>
          <div>
            <label
              htmlFor="visitor-password"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-soft-text"
            >
              <KeyRound className="h-3.5 w-3.5 text-deep-rose" aria-hidden="true" />
              <span>{t.gate.passwordLabel}</span>
            </label>
            <div className="relative">
              <input
                id="visitor-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                autoComplete="current-password"
                placeholder={t.gate.passwordPlaceholder}
                className="w-full rounded-2xl border border-blush/80 bg-white/90 py-3.5 pl-4 pr-12 text-sm text-ink-rose placeholder:text-soft-text/50 focus:border-deep-rose focus:outline-none focus:ring-2 focus:ring-blush/60"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? t.gate.hidePassword : t.gate.showPassword}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-2 text-soft-text hover:bg-soft-pink/70 hover:text-deep-rose"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="rounded-2xl border border-deep-rose/30 bg-soft-pink/80 px-4 py-2.5 text-xs font-medium text-deep-rose"
            >
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-deep-rose to-[#cd6d89] px-6 py-3 text-sm font-semibold text-white shadow-rose-soft transition hover:brightness-105 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>{submitting ? t.gate.unlocking : t.gate.button}</span>
          </button>
        </form>

        <p className="mt-5 text-xs text-soft-text/80">{t.gate.helperNote}</p>
      </motion.section>
    </main>
  );
};
