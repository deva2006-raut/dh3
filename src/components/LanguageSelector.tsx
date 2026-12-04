import React from 'react';
import { Globe } from 'lucide-react';
import { LANGUAGE_OPTIONS } from '../translations';
import { useLanguage } from '../hooks/useLanguage';

interface LanguageSelectorProps {
  compact?: boolean;
  className?: string;
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  compact = false,
  className = '',
}) => {
  const { language, setLanguage, t } = useLanguage();

  return (
    <div
      role="group"
      aria-label={t.nav.languageLabel}
      className={`inline-flex items-center gap-1 rounded-full border border-blush/60 bg-white/80 p-1 shadow-sm backdrop-blur-md ${className}`}
    >
      {!compact && (
        <span className="hidden pl-2 pr-1 text-deep-rose/70 sm:inline-flex">
          <Globe className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
      )}
      {LANGUAGE_OPTIONS.map((opt) => {
        const active = language === opt.code;
        return (
          <button
            key={opt.code}
            type="button"
            onClick={() => setLanguage(opt.code)}
            aria-pressed={active}
            className={`min-h-[34px] rounded-full px-2.5 py-1 text-xs font-medium transition-all sm:px-3 ${
              active
                ? 'bg-deep-rose text-white shadow-sm'
                : 'text-soft-text hover:bg-soft-pink/70 hover:text-ink-rose'
            }`}
          >
            {opt.nativeLabel}
          </button>
        );
      })}
    </div>
  );
};
