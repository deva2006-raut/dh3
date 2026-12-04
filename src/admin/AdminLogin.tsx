import React, { useState } from 'react';
import { Lock, LogIn, ShieldCheck } from 'lucide-react';
import { LanguageSelector } from '../components/LanguageSelector';
import { useLanguage } from '../hooks/useLanguage';
import { signInAdmin } from '../services/adminApi';

interface AdminLoginProps {
  onSuccess: () => void;
  unauthorizedWarning?: boolean;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({
  onSuccess,
  unauthorizedWarning = false,
}) => {
  const { t } = useLanguage();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(
    unauthorizedWarning ? t.admin.unauthorizedError : null,
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!identifier.trim() || !password) {
      setErrorMsg(t.admin.loginError);
      return;
    }

    setSubmitting(true);
    const result = await signInAdmin(identifier, password);
    setSubmitting(false);

    if (!result.ok) {
      setErrorMsg(
        result.errorType === 'config' ? t.gate.configError : t.admin.loginError,
      );
      return;
    }

    onSuccess();
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-dreamy-gradient px-4 py-12">
      <div className="mb-6">
        <LanguageSelector />
      </div>

      <section className="glass-card-warm w-full max-w-md rounded-3xl p-7 shadow-rose-soft sm:p-9">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-soft-pink text-deep-rose shadow-sm">
          <ShieldCheck className="h-7 w-7" aria-hidden="true" />
        </div>

        <h1 className="text-center font-serif-display text-3xl font-semibold text-ink-rose">
          {t.admin.loginTitle}
        </h1>
        <p className="mt-2 text-center text-sm text-soft-text">{t.admin.loginSubtitle}</p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          <div>
            <label
              htmlFor="admin-identifier"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-soft-text"
            >
              {t.admin.emailLabel}
            </label>
            <input
              id="admin-identifier"
              type="text"
              required
              autoComplete="username"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              className="w-full rounded-2xl border border-blush/80 bg-white/90 px-4 py-3 text-sm text-ink-rose focus:border-deep-rose focus:outline-none focus:ring-2 focus:ring-blush/60"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-soft-text"
            >
              {t.admin.passwordLabel}
            </label>
            <div className="relative">
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-2xl border border-blush/80 bg-white/90 py-3 pl-4 pr-10 text-sm text-ink-rose focus:border-deep-rose focus:outline-none focus:ring-2 focus:ring-blush/60"
              />
              <Lock
                className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-soft-text/60"
                aria-hidden="true"
              />
            </div>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="rounded-2xl border border-deep-rose/35 bg-soft-pink/85 px-4 py-2.5 text-xs font-medium text-deep-rose"
            >
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-deep-rose px-6 py-3 text-sm font-semibold text-white shadow-rose-soft transition hover:brightness-105 disabled:opacity-65"
          >
            <LogIn className="h-4 w-4" aria-hidden="true" />
            <span>{submitting ? t.admin.signingIn : t.admin.signInButton}</span>
          </button>
        </form>
      </section>
    </main>
  );
};
