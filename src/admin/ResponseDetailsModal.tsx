import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  MailCheck,
  MailWarning,
  RefreshCw,
  Trash2,
  X,
} from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import {
  fetchNotificationLogs,
  retryEmailNotification,
} from '../services/adminApi';
import type { ApologyResponseRecord, NotificationLogRecord } from '../types';

interface ResponseDetailsModalProps {
  response: ApologyResponseRecord;
  onClose: () => void;
  onToggleRead: (record: ApologyResponseRecord) => Promise<void>;
  onRequestDelete: (record: ApologyResponseRecord) => void;
}

export const ResponseDetailsModal: React.FC<ResponseDetailsModalProps> = ({
  response,
  onClose,
  onToggleRead,
  onRequestDelete,
}) => {
  const { t } = useLanguage();
  const [logs, setLogs] = useState<NotificationLogRecord[]>([]);
  const [loadingLogs, setLoadingLogs] = useState(true);
  const [retrying, setRetrying] = useState(false);
  const [retryFeedback, setRetryFeedback] = useState<string | null>(null);

  const loadLogs = async () => {
    setLoadingLogs(true);
    try {
      const data = await fetchNotificationLogs(response.id);
      setLogs(data);
    } catch {
      setLogs([]);
    } finally {
      setLoadingLogs(false);
    }
  };

  useEffect(() => {
    void loadLogs();
  }, [response.id]);

  const handleRetryEmail = async () => {
    setRetrying(true);
    setRetryFeedback(null);
    try {
      const res = await retryEmailNotification(response.id);
      if (res.ok) {
        setRetryFeedback(
          res.status === 'skipped_duplicate'
            ? 'Already sent previously.'
            : 'Notification sent.',
        );
      } else {
        setRetryFeedback(res.errorMessage || 'Email delivery failed.');
      }
      await loadLogs();
    } catch {
      setRetryFeedback('Unable to retry notification right now.');
    } finally {
      setRetrying(false);
    }
  };

  const hasSuccessfulSend = logs.some((l) => l.status === 'sent');

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="response-details-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink-rose/40 p-4 backdrop-blur-sm"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-blush/70 bg-cream p-6 shadow-2xl sm:p-8">
        <div className="flex items-start justify-between gap-4 border-b border-blush/40 pb-4">
          <div>
            <h2
              id="response-details-title"
              className="font-serif-display text-2xl font-semibold text-ink-rose sm:text-3xl"
            >
              {t.admin.details.title}
            </h2>
            <p className="mt-1 text-xs text-soft-text">
              {new Date(response.created_at).toLocaleString()} ·{' '}
              <span className="uppercase">{response.language}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.common.close}
            className="rounded-full p-2 text-soft-text hover:bg-soft-pink hover:text-deep-rose"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-6 space-y-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-blush/50 bg-white p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-soft-text">
                {t.admin.details.q1}
              </p>
              <p className="mt-1.5 text-sm font-semibold text-ink-rose">{response.answer_1}</p>
            </div>
            <div className="rounded-2xl border border-blush/50 bg-white p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-soft-text">
                {t.admin.details.q2}
              </p>
              <p className="mt-1.5 text-sm font-semibold text-ink-rose">{response.answer_2}</p>
            </div>
            <div className="rounded-2xl border border-blush/50 bg-white p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-soft-text">
                {t.admin.details.q3}
              </p>
              <p className="mt-1.5 text-sm font-semibold text-ink-rose">{response.answer_3}</p>
            </div>
          </div>

          <div className="rounded-2xl border border-blush/50 bg-white p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-soft-text">
              {t.admin.details.q4}
            </p>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-ink-rose">
              {response.personal_message || t.admin.details.noMessage}
            </p>
          </div>

          {response.quiz_answers && Object.keys(response.quiz_answers).length > 0 && (
            <div className="rounded-2xl border border-lavender bg-white p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-deep-rose">
                {t.admin.details.quizTitle}
              </p>
              <dl className="mt-3 space-y-2 text-sm">
                {Object.entries(response.quiz_answers).map(([k, v]) => (
                  <div key={k} className="flex flex-col sm:flex-row sm:gap-2">
                    <dt className="font-semibold uppercase text-soft-text">{k}:</dt>
                    <dd className="text-ink-rose">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {/* Email notification logs & retry */}
          <div className="rounded-2xl border border-blush/50 bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-soft-text">
                {t.admin.details.notificationsTitle}
              </p>
              {!hasSuccessfulSend && (
                <button
                  type="button"
                  onClick={() => void handleRetryEmail()}
                  disabled={retrying}
                  className="inline-flex items-center gap-1.5 rounded-full bg-soft-pink px-3 py-1.5 text-xs font-semibold text-deep-rose transition hover:bg-blush/70 disabled:opacity-60"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${retrying ? 'animate-spin' : ''}`} />
                  <span>
                    {retrying ? t.admin.details.retryingEmail : t.admin.details.retryEmail}
                  </span>
                </button>
              )}
            </div>

            {retryFeedback && (
              <p className="mt-2 text-xs font-medium text-deep-rose">{retryFeedback}</p>
            )}

            {loadingLogs ? (
              <p className="mt-3 text-xs text-soft-text">{t.common.loading}</p>
            ) : logs.length === 0 ? (
              <p className="mt-3 text-xs text-soft-text">{t.admin.details.noLogs}</p>
            ) : (
              <ul className="mt-3 space-y-2 text-xs">
                {logs.map((log) => (
                  <li
                    key={log.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-cream px-3 py-2"
                  >
                    <span className="inline-flex items-center gap-1.5 font-medium text-ink-rose">
                      {log.status === 'sent' ? (
                        <MailCheck className="h-3.5 w-3.5 text-emerald-600" />
                      ) : (
                        <MailWarning className="h-3.5 w-3.5 text-amber-600" />
                      )}
                      <span className="uppercase">{log.status}</span> · {log.recipient}
                    </span>
                    <span className="text-soft-text">
                      {new Date(log.created_at).toLocaleString()}
                    </span>
                    {log.error_message && (
                      <p className="w-full text-[11px] text-deep-rose">
                        {log.error_message}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-blush/40 pt-4">
          <button
            type="button"
            onClick={() => void onToggleRead(response)}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-blush bg-white px-4 py-2 text-xs font-semibold text-ink-rose hover:bg-soft-pink"
          >
            <CheckCircle2 className="h-3.5 w-3.5 text-deep-rose" />
            <span>
              {response.is_read ? t.admin.table.markUnread : t.admin.table.markRead}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onRequestDelete(response)}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>{t.admin.table.delete}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
