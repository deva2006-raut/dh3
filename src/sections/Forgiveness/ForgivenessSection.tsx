import React, { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Heart, Lock, RefreshCw, Send } from 'lucide-react';
import { SectionWrapper } from '../../components/SectionWrapper';
import { useLanguage } from '../../hooks/useLanguage';
import { useVisitorAuth } from '../../hooks/useVisitorAuth';
import { submitApologyResponse } from '../../services/visitorApi';
import type { QuizAnswersPayload } from '../../types';

const DRAFT_STORAGE_KEY = 'ola_forgiveness_draft';

function createSubmissionId(): string {
  return typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

interface ForgivenessSectionProps {
  quizAnswers: QuizAnswersPayload;
  includeQuizInSubmission: boolean;
  onToggleIncludeQuiz: (next: boolean) => void;
}

export const ForgivenessSection: React.FC<ForgivenessSectionProps> = ({
  quizAnswers,
  includeQuizInSubmission,
  onToggleIncludeQuiz,
}) => {
  const { language, t } = useLanguage();
  const { session, lockSession } = useVisitorAuth();
  const shouldReduceMotion = useReducedMotion();

  const initialDraft = useMemo(() => {
    if (typeof window === 'undefined') return null;
    try {
      const raw = window.sessionStorage.getItem(DRAFT_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Record<string, string>) : null;
    } catch {
      return null;
    }
  }, []);

  const [answer1, setAnswer1] = useState(initialDraft?.answer1 || '');
  const [answer2, setAnswer2] = useState(initialDraft?.answer2 || '');
  const [answer3, setAnswer3] = useState(initialDraft?.answer3 || '');
  const [personalMessage, setPersonalMessage] = useState(
    initialDraft?.personalMessage || '',
  );
  const [clientSubmissionId, setClientSubmissionId] = useState(
    () => initialDraft?.clientSubmissionId || createSubmissionId(),
  );

  const [validationError, setValidationError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  useEffect(() => {
    if (submittedSuccess || typeof window === 'undefined') return;
    try {
      window.sessionStorage.setItem(
        DRAFT_STORAGE_KEY,
        JSON.stringify({
          answer1,
          answer2,
          answer3,
          personalMessage,
          clientSubmissionId,
        }),
      );
    } catch {
      // ignore storage quota errors
    }
  }, [answer1, answer2, answer3, personalMessage, clientSubmissionId, submittedSuccess]);

  const hasAnyQuizAnswer = useMemo(
    () => Object.values(quizAnswers).some((val) => Boolean(val && val.trim())),
    [quizAnswers],
  );

  const performSubmit = async () => {
    setValidationError(null);
    setSubmitError(null);

    if (!answer1) {
      setValidationError(t.sections.forgiveness.validationQ1);
      return;
    }
    if (!answer2) {
      setValidationError(t.sections.forgiveness.validationQ2);
      return;
    }
    if (!answer3) {
      setValidationError(t.sections.forgiveness.validationQ3);
      return;
    }

    if (!session?.token) {
      setSubmitError(t.sections.forgiveness.sessionExpiredError);
      return;
    }

    setSubmitting(true);
    const res = await submitApologyResponse({
      sessionToken: session.token,
      clientSubmissionId,
      language,
      answer_1: answer1,
      answer_2: answer2,
      answer_3: answer3,
      personal_message: personalMessage,
      quiz_answers:
        includeQuizInSubmission && hasAnyQuizAnswer ? quizAnswers : null,
    });
    setSubmitting(false);

    if (res.ok) {
      if (typeof window !== 'undefined') {
        window.sessionStorage.removeItem(DRAFT_STORAGE_KEY);
      }
      setSubmittedSuccess(true);
      return;
    }

    if (res.errorType === 'session_expired') {
      setSubmitError(t.sections.forgiveness.sessionExpiredError);
      return;
    }

    setSubmitError(t.sections.forgiveness.submitError);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    void performSubmit();
  };

  const handleResetForAnother = () => {
    if (typeof window !== 'undefined') {
      window.sessionStorage.removeItem(DRAFT_STORAGE_KEY);
    }
    setAnswer1('');
    setAnswer2('');
    setAnswer3('');
    setPersonalMessage('');
    setSubmittedSuccess(false);
    setSubmitError(null);
    setValidationError(null);
    setClientSubmissionId(createSubmissionId());
  };

  return (
    <SectionWrapper id="forgiveness" className="bg-cream">
      <div className="mx-auto max-w-2xl text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-soft-pink/80 px-3.5 py-1 text-xs font-medium text-deep-rose">
          <Heart className="h-3.5 w-3.5 fill-blush" aria-hidden="true" />
          <span>{t.sections.forgiveness.eyebrow}</span>
        </span>
        <h2 className="mt-3 font-serif-display text-3xl font-semibold text-ink-rose sm:text-4xl">
          {t.sections.forgiveness.heading}
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-soft-text sm:text-base">
          {t.sections.forgiveness.subtitle}
        </p>
      </div>

      <div className="mx-auto mt-10 max-w-2xl">
        {submittedSuccess ? (
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45 }}
            className="glass-card-warm rounded-3xl p-8 text-center shadow-rose-soft sm:p-12"
          >
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white text-deep-rose shadow-rose-glow">
              <CheckCircle2 className="h-9 w-9" aria-hidden="true" />
            </div>

            <h3 className="mt-5 font-serif-display text-3xl font-semibold text-ink-rose">
              {t.sections.forgiveness.successHeading}
            </h3>
            <p className="mt-3 text-base leading-relaxed text-ink-rose">
              {t.sections.forgiveness.successBody}
            </p>
            <p className="mt-3 text-xs text-soft-text">
              {t.sections.forgiveness.successNote}
            </p>

            <button
              type="button"
              onClick={handleResetForAnother}
              className="mt-7 inline-flex min-h-[42px] items-center gap-2 rounded-full border border-blush bg-white px-5 py-2 text-xs font-semibold text-deep-rose transition hover:bg-soft-pink"
            >
              <span>{t.sections.forgiveness.editAgainButton}</span>
            </button>
          </motion.div>
        ) : (
          <form
            onSubmit={handleSubmit}
            noValidate
            className="glass-card-warm space-y-8 rounded-3xl p-6 shadow-rose-soft sm:p-9"
          >
            {/* Question 1 */}
            <fieldset>
              <legend className="text-base font-semibold text-ink-rose sm:text-lg">
                1. {t.sections.forgiveness.q1Label}{' '}
                <span className="text-deep-rose" aria-hidden="true">
                  *
                </span>
              </legend>
              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {t.sections.forgiveness.q1Options.map((option) => {
                  const selected = answer1 === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => {
                        setAnswer1(option);
                        setValidationError(null);
                      }}
                      aria-pressed={selected}
                      className={`min-h-[48px] rounded-2xl border px-4 py-3 text-sm font-medium transition ${
                        selected
                          ? 'border-deep-rose bg-deep-rose text-white shadow-sm'
                          : 'border-blush/80 bg-white/90 text-ink-rose hover:bg-soft-pink/70'
                      }`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* Question 2 */}
            <fieldset>
              <legend className="text-base font-semibold text-ink-rose sm:text-lg">
                2. {t.sections.forgiveness.q2Label}{' '}
                <span className="text-deep-rose" aria-hidden="true">
                  *
                </span>
              </legend>
              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {t.sections.forgiveness.q2Options.map((option) => {
                  const selected = answer2 === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => {
                        setAnswer2(option);
                        setValidationError(null);
                      }}
                      aria-pressed={selected}
                      className={`min-h-[48px] rounded-2xl border px-4 py-3 text-sm font-medium transition ${
                        selected
                          ? 'border-deep-rose bg-deep-rose text-white shadow-sm'
                          : 'border-blush/80 bg-white/90 text-ink-rose hover:bg-soft-pink/70'
                      }`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* Question 3 */}
            <fieldset>
              <legend className="text-base font-semibold text-ink-rose sm:text-lg">
                3. {t.sections.forgiveness.q3Label}{' '}
                <span className="text-deep-rose" aria-hidden="true">
                  *
                </span>
              </legend>
              <div className="mt-3 flex flex-wrap gap-2.5">
                {t.sections.forgiveness.q3Options.map((option) => {
                  const selected = answer3 === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => {
                        setAnswer3(option);
                        setValidationError(null);
                      }}
                      aria-pressed={selected}
                      className={`min-h-[44px] rounded-full border px-4 py-2 text-sm font-medium transition ${
                        selected
                          ? 'border-deep-rose bg-deep-rose text-white shadow-sm'
                          : 'border-blush/80 bg-white/90 text-ink-rose hover:bg-soft-pink/70'
                      }`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* Question 4 (Optional) */}
            <div>
              <label
                htmlFor="forgiveness-message"
                className="flex items-center justify-between text-base font-semibold text-ink-rose sm:text-lg"
              >
                <span>4. {t.sections.forgiveness.q4Label}</span>
                <span className="rounded-full bg-white/80 px-2.5 py-0.5 text-xs font-medium text-soft-text">
                  {t.common.optional}
                </span>
              </label>
              <textarea
                id="forgiveness-message"
                rows={5}
                maxLength={5000}
                value={personalMessage}
                onChange={(e) => setPersonalMessage(e.target.value)}
                placeholder={t.sections.forgiveness.q4Placeholder}
                className="mt-3 w-full resize-y rounded-2xl border border-blush/80 bg-white/90 p-4 text-sm leading-relaxed text-ink-rose placeholder:text-soft-text/55 focus:border-deep-rose focus:outline-none focus:ring-2 focus:ring-blush/60 sm:text-base"
              />
            </div>

            {/* Optional Quiz attachment opt-in */}
            {hasAnyQuizAnswer && (
              <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-lavender bg-white/80 p-4 text-xs text-ink-rose sm:text-sm">
                <input
                  type="checkbox"
                  checked={includeQuizInSubmission}
                  onChange={(e) => onToggleIncludeQuiz(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-blush text-deep-rose focus:ring-deep-rose"
                />
                <span>{t.sections.forgiveness.includeQuizCheckbox}</span>
              </label>
            )}

            {/* Privacy Notice */}
            <div className="flex items-start gap-2.5 rounded-2xl border border-blush/50 bg-white/70 p-4 text-xs leading-relaxed text-soft-text">
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-deep-rose" aria-hidden="true" />
              <p>{t.sections.forgiveness.privacyNotice}</p>
            </div>

            {validationError && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-2xl border border-deep-rose/30 bg-soft-pink/85 px-4 py-3 text-sm font-medium text-deep-rose"
              >
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{validationError}</span>
              </div>
            )}

            {submitError && (
              <div
                role="alert"
                className="space-y-3 rounded-2xl border border-deep-rose/40 bg-soft-pink/90 p-4 text-sm text-deep-rose"
              >
                <div className="flex items-start gap-2">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{submitError}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => void performSubmit()}
                    disabled={submitting}
                    className="inline-flex items-center gap-1.5 rounded-full bg-deep-rose px-4 py-1.5 text-xs font-semibold text-white"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>{t.common.retry}</span>
                  </button>
                  {submitError === t.sections.forgiveness.sessionExpiredError && (
                    <button
                      type="button"
                      onClick={lockSession}
                      className="inline-flex items-center gap-1.5 rounded-full border border-deep-rose bg-white px-4 py-1.5 text-xs font-semibold text-deep-rose"
                    >
                      <span>{t.nav.lockSite}</span>
                    </button>
                  )}
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-deep-rose via-[#c76482] to-[#b85c78] px-8 py-3.5 text-base font-semibold text-white shadow-rose-soft transition hover:brightness-105 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>
                {submitting
                  ? t.sections.forgiveness.submitting
                  : t.sections.forgiveness.submitButton}
              </span>
            </button>
          </form>
        )}
      </div>
    </SectionWrapper>
  );
};
