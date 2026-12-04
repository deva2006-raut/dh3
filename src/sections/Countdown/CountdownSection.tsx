import React, { useEffect, useMemo, useState } from 'react';
import { CalendarHeart, Clock } from 'lucide-react';
import { SectionWrapper } from '../../components/SectionWrapper';
import { siteConfig } from '../../config/siteConfig';
import { useLanguage } from '../../hooks/useLanguage';
import { fetchCountdownSettings } from '../../services/visitorApi';

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
}

function computeTimeLeft(targetIso: string): TimeLeft | null {
  const targetMs = new Date(targetIso).getTime();
  if (Number.isNaN(targetMs)) return null;

  const diff = targetMs - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  return { days, hours, minutes, seconds, isPast: false };
}

export const CountdownSection: React.FC = () => {
  const { t } = useLanguage();
  const [targetDate, setTargetDate] = useState<string | null>(
    siteConfig.defaultCountdownDate,
  );
  const [customLabel, setCustomLabel] = useState<string | null>(
    siteConfig.defaultCountdownLabel,
  );
  const [nowTick, setNowTick] = useState(() => Date.now());

  useEffect(() => {
    let active = true;
    fetchCountdownSettings().then((res) => {
      if (!active) return;
      if (res.targetDate) setTargetDate(res.targetDate);
      if (res.label) setCustomLabel(res.label);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!targetDate) return;
    const interval = window.setInterval(() => {
      setNowTick(Date.now());
    }, 1000);
    return () => window.clearInterval(interval);
  }, [targetDate]);

  const timeLeft = useMemo(() => {
    void nowTick;
    if (!targetDate) return null;
    return computeTimeLeft(targetDate);
  }, [targetDate, nowTick]);

  const localTimezone = useMemo(() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local';
    } catch {
      return 'Local';
    }
  }, []);

  return (
    <SectionWrapper
      id="countdown"
      className="bg-gradient-to-b from-cream via-soft-pink/30 to-cream"
    >
      <div className="mx-auto max-w-2xl text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3.5 py-1 text-xs font-medium text-deep-rose shadow-sm">
          <CalendarHeart className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.sections.countdown.eyebrow}</span>
        </span>
        <h2 className="mt-3 font-serif-display text-3xl font-semibold text-ink-rose sm:text-4xl">
          {customLabel || t.sections.countdown.heading}
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-soft-text sm:text-base">
          {t.sections.countdown.subtitle}
        </p>

        {!timeLeft ? (
          <div className="glass-card-warm mx-auto mt-9 max-w-lg rounded-3xl p-8 shadow-rose-soft">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white text-deep-rose shadow-sm">
              <Clock className="h-6 w-6" aria-hidden="true" />
            </div>
            <h3 className="mt-4 font-serif-display text-2xl font-semibold text-ink-rose">
              {t.sections.countdown.unconfiguredTitle}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-soft-text">
              {t.sections.countdown.unconfiguredMessage}
            </p>
          </div>
        ) : timeLeft.isPast ? (
          <div className="glass-card-warm mx-auto mt-9 max-w-lg rounded-3xl p-8 shadow-rose-soft">
            <h3 className="font-serif-display text-3xl font-semibold text-deep-rose">
              {t.sections.countdown.completedTitle}
            </h3>
            <p className="mt-3 text-base text-ink-rose">
              {t.sections.countdown.completedMessage}
            </p>
          </div>
        ) : (
          <div className="mt-9">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {[
                { value: timeLeft.days, label: t.sections.countdown.days },
                { value: timeLeft.hours, label: t.sections.countdown.hours },
                { value: timeLeft.minutes, label: t.sections.countdown.minutes },
                { value: timeLeft.seconds, label: t.sections.countdown.seconds },
              ].map((unit) => (
                <div
                  key={unit.label}
                  className="glass-card-warm flex flex-col items-center justify-center rounded-3xl px-4 py-6 shadow-rose-soft"
                >
                  <span className="font-serif-display text-4xl font-bold tabular-nums text-deep-rose sm:text-5xl">
                    {String(unit.value).padStart(2, '0')}
                  </span>
                  <span className="mt-1.5 text-xs font-semibold uppercase tracking-wider text-soft-text">
                    {unit.label}
                  </span>
                </div>
              ))}
            </div>
            <p className="mt-4 text-xs text-soft-text/75">
              {t.sections.countdown.timezoneNote.replace('{tz}', localTimezone)}
            </p>
          </div>
        )}
      </div>
    </SectionWrapper>
  );
};
