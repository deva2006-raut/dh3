import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Heart, RotateCcw, Sparkles } from 'lucide-react';
import { SectionWrapper } from '../../components/SectionWrapper';
import { useLanguage } from '../../hooks/useLanguage';
import { translations } from '../../translations';
import type { QuizAnswersPayload } from '../../types';

interface CoupleQuizSectionProps {
  quizAnswers: QuizAnswersPayload;
  onChangeQuizAnswers: (next: QuizAnswersPayload) => void;
  includeQuizInSubmission: boolean;
  onToggleIncludeQuiz: (next: boolean) => void;
}

export const CoupleQuizSection: React.FC<CoupleQuizSectionProps> = ({
  quizAnswers,
  onChangeQuizAnswers,
  includeQuizInSubmission,
  onToggleIncludeQuiz,
}) => {
  const { t } = useLanguage();
  const shouldReduceMotion = useReducedMotion();

  const questions = t.sections.quiz.questions;
  const [currentStep, setCurrentStep] = useState(0);
  const [completed, setCompleted] = useState(false);

  const activeQuestion = questions[currentStep];
  const activeKey = activeQuestion.id as keyof QuizAnswersPayload;
  const currentValue = quizAnswers[activeKey] || '';
  const allLanguagePresetsForStep: readonly string[] = [
    ...translations.en.sections.quiz.questions[currentStep].options,
    ...translations.hi.sections.quiz.questions[currentStep].options,
    ...translations.mr.sections.quiz.questions[currentStep].options,
  ];
  const isPresetSelected = allLanguagePresetsForStep.includes(currentValue);

  const selectOption = (value: string) => {
    onChangeQuizAnswers({
      ...quizAnswers,
      [activeKey]: value,
    });
  };

  const handleNext = () => {
    if (currentStep < questions.length - 1) {
      setCurrentStep((s) => s + 1);
    } else {
      setCompleted(true);
    }
  };

  const handlePrev = () => {
    if (completed) {
      setCompleted(false);
    } else if (currentStep > 0) {
      setCurrentStep((s) => s - 1);
    }
  };

  const handleRestart = () => {
    onChangeQuizAnswers({});
    onToggleIncludeQuiz(false);
    setCurrentStep(0);
    setCompleted(false);
  };

  const progressText = t.sections.quiz.questionProgress
    .replace('{current}', String(currentStep + 1))
    .replace('{total}', String(questions.length));

  return (
    <SectionWrapper
      id="couple-quiz"
      className="bg-gradient-to-b from-cream via-lavender/25 to-cream"
    >
      <div className="mx-auto max-w-2xl text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3.5 py-1 text-xs font-medium text-deep-rose shadow-sm">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.sections.quiz.eyebrow}</span>
        </span>
        <h2 className="mt-3 font-serif-display text-3xl font-semibold text-ink-rose sm:text-4xl">
          {t.sections.quiz.heading}
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-soft-text sm:text-base">
          {t.sections.quiz.subtitle}
        </p>
      </div>

      <div className="glass-card-warm mx-auto mt-10 max-w-xl rounded-3xl p-6 shadow-rose-soft sm:p-8">
        {!completed ? (
          <>
            {/* Progress indicator */}
            <div className="mb-6">
              <div className="flex items-center justify-between text-xs font-semibold text-deep-rose">
                <span>{progressText}</span>
                <span>{Math.round(((currentStep + 1) / questions.length) * 100)}%</span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-soft-pink">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-blush to-deep-rose"
                  animate={{ width: `${((currentStep + 1) / questions.length) * 100}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeQuestion.id}
                initial={shouldReduceMotion ? false : { opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={shouldReduceMotion ? undefined : { opacity: 0, x: -14 }}
                transition={{ duration: 0.25 }}
              >
                <h3 className="font-serif-display text-2xl font-semibold text-ink-rose">
                  {activeQuestion.question}
                </h3>

                <div className="mt-5 grid grid-cols-1 gap-2.5">
                  {activeQuestion.options.map((opt) => {
                    const selected = currentValue === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => selectOption(opt)}
                        aria-pressed={selected}
                        className={`min-h-[46px] rounded-2xl border px-4 py-3 text-left text-sm transition ${
                          selected
                            ? 'border-deep-rose bg-deep-rose text-white shadow-sm'
                            : 'border-blush/70 bg-white/85 text-ink-rose hover:border-deep-rose/50 hover:bg-soft-pink/55'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {/* Optional custom text answer */}
                <div className="mt-4">
                  <input
                    type="text"
                    value={isPresetSelected ? '' : currentValue}
                    onChange={(e) => selectOption(e.target.value)}
                    placeholder={t.sections.quiz.optionalCustomPlaceholder}
                    className="w-full rounded-2xl border border-blush/70 bg-white/90 px-4 py-3 text-sm text-ink-rose placeholder:text-soft-text/55 focus:border-deep-rose focus:outline-none focus:ring-2 focus:ring-blush/50"
                  />
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="mt-6 flex items-center justify-between gap-3 border-t border-blush/35 pt-4">
              <button
                type="button"
                onClick={handlePrev}
                disabled={currentStep === 0}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-blush bg-white px-4 py-2 text-xs font-semibold text-ink-rose transition hover:bg-soft-pink disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>{t.sections.quiz.prevButton}</span>
              </button>

              <button
                type="button"
                onClick={handleNext}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-deep-rose px-5 py-2 text-xs font-semibold text-white shadow-sm transition hover:brightness-105"
              >
                <span>
                  {currentStep === questions.length - 1
                    ? t.sections.quiz.finishButton
                    : t.sections.quiz.nextButton}
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </>
        ) : (
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-4 text-center"
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white text-deep-rose shadow-sm">
              <Heart className="h-6 w-6 fill-blush" />
            </div>

            <h3 className="font-serif-display text-2xl font-semibold text-ink-rose">
              {t.sections.quiz.finalTitle}
            </h3>
            <p className="text-sm leading-relaxed text-soft-text">
              {t.sections.quiz.finalMessage}
            </p>

            {/* Explicit opt-in toggle — never submitted automatically */}
            <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-2xl border border-blush/70 bg-white/80 p-4 text-left text-xs text-ink-rose">
              <input
                type="checkbox"
                checked={includeQuizInSubmission}
                onChange={(e) => onToggleIncludeQuiz(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-blush text-deep-rose focus:ring-deep-rose"
              />
              <span>{t.sections.quiz.includeToggleLabel}</span>
            </label>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleRestart}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-blush bg-white px-4 py-2 text-xs font-semibold text-deep-rose transition hover:bg-soft-pink"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{t.sections.quiz.restartButton}</span>
              </button>
            </div>
          </motion.div>
        )}

        <p className="mt-4 text-center text-[11px] text-soft-text/75">
          {t.sections.quiz.privacyNote}
        </p>
      </div>
    </SectionWrapper>
  );
};
