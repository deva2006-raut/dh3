import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Download,
  Eye,
  Heart,
  Inbox,
  LogOut,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import { LanguageSelector } from '../components/LanguageSelector';
import { useLanguage } from '../hooks/useLanguage';
import {
  deleteResponseRecord,
  fetchAllResponses,
  saveCountdownSettings,
  signOutAdmin,
  updateResponseReadStatus,
} from '../services/adminApi';
import { isSupabaseConfigured } from '../services/supabaseClient';
import { fetchCountdownSettings } from '../services/visitorApi';
import type { ApologyResponseRecord } from '../types';
import { ResponseDetailsModal } from './ResponseDetailsModal';

type DateFilter = 'all' | 'today' | '7d' | '30d';

function escapeCsvCell(value: string): string {
  const safe = value.replace(/"/g, '""');
  return `"${safe}"`;
}

export const AdminDashboard: React.FC<{ onSignedOut: () => void }> = ({
  onSignedOut,
}) => {
  const { t } = useLanguage();
  const [responses, setResponses] = useState<ApologyResponseRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState<DateFilter>('all');
  const [selectedResponse, setSelectedResponse] =
    useState<ApologyResponseRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ApologyResponseRecord | null>(
    null,
  );

  // Countdown configuration state
  const [countdownDateInput, setCountdownDateInput] = useState('');
  const [countdownLabelInput, setCountdownLabelInput] = useState('');
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsFeedback, setSettingsFeedback] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const [rows, settings] = await Promise.all([
        fetchAllResponses(),
        fetchCountdownSettings(),
      ]);
      setResponses(rows);
      if (settings.targetDate) {
        // Format ISO string to datetime-local input value if valid
        const dt = new Date(settings.targetDate);
        if (!Number.isNaN(dt.getTime())) {
          const pad = (n: number) => String(n).padStart(2, '0');
          const localValue = `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(
            dt.getDate(),
          )}T${pad(dt.getHours())}:${pad(dt.getMinutes())}`;
          setCountdownDateInput(localValue);
        }
      } else {
        setCountdownDateInput('');
      }
      setCountdownLabelInput(settings.label || '');
    } catch {
      setErrorMsg('Unable to load responses. Verify your admin permissions.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const filteredResponses = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const now = Date.now();

    return responses.filter((item) => {
      if (dateFilter !== 'all') {
        const createdMs = new Date(item.created_at).getTime();
        if (dateFilter === 'today') {
          const todayStart = new Date();
          todayStart.setHours(0, 0, 0, 0);
          if (createdMs < todayStart.getTime()) return false;
        } else if (dateFilter === '7d') {
          if (now - createdMs > 7 * 24 * 60 * 60 * 1000) return false;
        } else if (dateFilter === '30d') {
          if (now - createdMs > 30 * 24 * 60 * 60 * 1000) return false;
        }
      }

      if (!query) return true;
      const haystack = [
        item.answer_1,
        item.answer_2,
        item.answer_3,
        item.personal_message || '',
        item.language,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(query);
    });
  }, [responses, searchQuery, dateFilter]);

  const unreadCount = useMemo(
    () => responses.filter((r) => !r.is_read).length,
    [responses],
  );

  const latestTimestamp = responses[0]?.created_at
    ? new Date(responses[0].created_at).toLocaleString()
    : t.admin.stats.noneYet;

  const handleToggleRead = async (record: ApologyResponseRecord) => {
    const nextRead = !record.is_read;
    try {
      await updateResponseReadStatus(record.id, nextRead);
      setResponses((prev) =>
        prev.map((r) => (r.id === record.id ? { ...r, is_read: nextRead } : r)),
      );
      setSelectedResponse((prev) =>
        prev && prev.id === record.id ? { ...prev, is_read: nextRead } : prev,
      );
    } catch {
      setErrorMsg('Failed to update read status.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteResponseRecord(deleteTarget.id);
      setResponses((prev) => prev.filter((r) => r.id !== deleteTarget.id));
      if (selectedResponse?.id === deleteTarget.id) {
        setSelectedResponse(null);
      }
      setDeleteTarget(null);
    } catch {
      setErrorMsg('Failed to delete response.');
    }
  };

  const handleExportCsv = () => {
    const headers = [
      'ID',
      'Created At',
      'Language',
      'Read',
      'Still Angry?',
      'One More Chance?',
      'Feeling Now',
      'Personal Message',
      'Quiz Answers',
    ];

    const rows = filteredResponses.map((r) => [
      r.id,
      r.created_at,
      r.language,
      r.is_read ? 'Yes' : 'No',
      r.answer_1,
      r.answer_2,
      r.answer_3,
      r.personal_message || '',
      r.quiz_answers ? JSON.stringify(r.quiz_answers) : '',
    ]);

    const csvContent =
      '\uFEFF' +
      [headers, ...rows]
        .map((row) => row.map((cell) => escapeCsvCell(String(cell))).join(','))
        .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `our-little-apology-responses-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleSaveCountdown = async (clear = false) => {
    setSavingSettings(true);
    setSettingsFeedback(null);
    try {
      const isoValue =
        !clear && countdownDateInput
          ? new Date(countdownDateInput).toISOString()
          : null;
      await saveCountdownSettings(
        isoValue,
        !clear && countdownLabelInput.trim() ? countdownLabelInput.trim() : null,
      );
      if (clear) {
        setCountdownDateInput('');
        setCountdownLabelInput('');
      }
      setSettingsFeedback(t.admin.settings.savedToast);
    } catch {
      setSettingsFeedback('Unable to save countdown settings.');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleSignOut = async () => {
    await signOutAdmin();
    onSignedOut();
  };

  return (
    <div className="min-h-screen bg-cream pb-16">
      {/* Header */}
      <header className="border-b border-blush/50 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-soft-pink text-deep-rose">
              <Heart className="h-5 w-5 fill-blush" />
            </span>
            <div>
              <h1 className="font-serif-display text-2xl font-semibold text-ink-rose">
                {t.admin.title}
              </h1>
              <p className="text-xs text-soft-text">{t.admin.subtitle}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <LanguageSelector compact />
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-blush bg-white px-4 py-1.5 text-xs font-semibold text-deep-rose transition hover:bg-soft-pink"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>{t.admin.signOutButton}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-8 px-4 pt-8 sm:px-6">
        {!isSupabaseConfigured && (
          <div className="rounded-2xl border border-blush bg-soft-pink/70 px-4 py-3 text-xs font-medium text-ink-rose">
            Local Dev Mode: Responses & settings are stored temporarily in local dev server memory. Configure Supabase & Resend credentials for persistent cloud storage and email alerts.
          </div>
        )}

        {/* Stats Cards */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="glass-card-warm rounded-3xl p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-soft-text">
              {t.admin.stats.total}
            </p>
            <p className="mt-2 font-serif-display text-4xl font-bold text-ink-rose">
              {responses.length}
            </p>
          </div>
          <div className="glass-card-warm rounded-3xl p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-soft-text">
              {t.admin.stats.unread}
            </p>
            <p className="mt-2 font-serif-display text-4xl font-bold text-deep-rose">
              {unreadCount}
            </p>
          </div>
          <div className="glass-card-warm rounded-3xl p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-soft-text">
              {t.admin.stats.latest}
            </p>
            <p className="mt-2 text-sm font-semibold text-ink-rose">{latestTimestamp}</p>
          </div>
        </section>

        {/* Toolbar */}
        <section className="glass-card flex flex-wrap items-center justify-between gap-3 rounded-3xl p-4 sm:p-5">
          <div className="flex flex-1 flex-wrap items-center gap-3">
            <div className="relative min-w-[220px] flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-soft-text/60" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.admin.filters.searchPlaceholder}
                className="w-full rounded-full border border-blush/70 bg-white py-2.5 pl-10 pr-4 text-sm text-ink-rose focus:border-deep-rose focus:outline-none"
              />
            </div>

            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value as DateFilter)}
              className="rounded-full border border-blush/70 bg-white px-4 py-2.5 text-xs font-semibold text-ink-rose focus:border-deep-rose focus:outline-none"
            >
              <option value="all">{t.admin.filters.allDates}</option>
              <option value="today">{t.admin.filters.today}</option>
              <option value="7d">{t.admin.filters.last7Days}</option>
              <option value="30d">{t.admin.filters.last30Days}</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void loadData()}
              disabled={loading}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-blush bg-white px-4 py-2 text-xs font-semibold text-ink-rose hover:bg-soft-pink"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>{t.admin.filters.refresh}</span>
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={filteredResponses.length === 0}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-deep-rose px-4 py-2 text-xs font-semibold text-white shadow-sm hover:brightness-105 disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{t.admin.filters.exportCsv}</span>
            </button>
          </div>
        </section>

        {errorMsg && (
          <div
            role="alert"
            className="rounded-2xl border border-deep-rose/35 bg-soft-pink/80 p-4 text-sm font-medium text-deep-rose"
          >
            {errorMsg}
          </div>
        )}

        {/* Responses List */}
        <section className="glass-card overflow-hidden rounded-3xl">
          {loading ? (
            <div className="p-12 text-center text-sm text-soft-text">
              {t.common.loading}
            </div>
          ) : filteredResponses.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-12 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-soft-pink text-deep-rose">
                <Inbox className="h-6 w-6" />
              </div>
              <h2 className="mt-4 font-serif-display text-2xl font-semibold text-ink-rose">
                {t.admin.table.emptyTitle}
              </h2>
              <p className="mt-1 max-w-sm text-sm text-soft-text">
                {t.admin.table.emptyBody}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-blush/40">
              {filteredResponses.map((item) => (
                <div
                  key={item.id}
                  className={`flex flex-col justify-between gap-4 p-5 transition sm:flex-row sm:items-center ${
                    !item.is_read ? 'bg-soft-pink/25' : 'bg-white/60'
                  }`}
                >
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          item.is_read
                            ? 'bg-cream text-soft-text'
                            : 'bg-deep-rose text-white'
                        }`}
                      >
                        {item.is_read
                          ? t.admin.table.readBadge
                          : t.admin.table.unreadBadge}
                      </span>
                      <span className="rounded-full bg-lavender/50 px-2.5 py-0.5 text-[11px] font-semibold uppercase text-ink-rose">
                        {item.language}
                      </span>
                      <span className="text-xs text-soft-text">
                        {new Date(item.created_at).toLocaleString()}
                      </span>
                    </div>

                    <p className="text-sm font-semibold text-ink-rose">
                      {item.answer_1} · {item.answer_2} · {item.answer_3}
                    </p>

                    {item.personal_message && (
                      <p className="line-clamp-2 text-xs text-soft-text">
                        {item.personal_message}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedResponse(item)}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-deep-rose px-4 py-1.5 text-xs font-semibold text-white hover:brightness-105"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>{t.admin.table.viewDetails}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleToggleRead(item)}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-blush bg-white px-3.5 py-1.5 text-xs font-semibold text-ink-rose hover:bg-soft-pink"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-deep-rose" />
                      <span>
                        {item.is_read
                          ? t.admin.table.markUnread
                          : t.admin.table.markRead}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      aria-label={t.admin.table.delete}
                      className="inline-flex min-h-[38px] items-center justify-center rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Special Day Countdown Config */}
        <section className="glass-card-warm rounded-3xl p-6">
          <div className="flex items-center gap-2 text-deep-rose">
            <Calendar className="h-5 w-5" />
            <h2 className="font-serif-display text-2xl font-semibold text-ink-rose">
              {t.admin.settings.title}
            </h2>
          </div>
          <p className="mt-1 text-xs text-soft-text">{t.admin.settings.subtitle}</p>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="countdown-date"
                className="mb-1 block text-xs font-semibold text-soft-text"
              >
                {t.admin.settings.dateLabel}
              </label>
              <input
                id="countdown-date"
                type="datetime-local"
                value={countdownDateInput}
                onChange={(e) => setCountdownDateInput(e.target.value)}
                className="w-full rounded-2xl border border-blush/80 bg-white px-4 py-2.5 text-sm text-ink-rose focus:border-deep-rose focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="countdown-label"
                className="mb-1 block text-xs font-semibold text-soft-text"
              >
                {t.admin.settings.labelInput}
              </label>
              <input
                id="countdown-label"
                type="text"
                value={countdownLabelInput}
                onChange={(e) => setCountdownLabelInput(e.target.value)}
                className="w-full rounded-2xl border border-blush/80 bg-white px-4 py-2.5 text-sm text-ink-rose focus:border-deep-rose focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={savingSettings}
              onClick={() => void handleSaveCountdown(false)}
              className="inline-flex min-h-[40px] items-center rounded-full bg-deep-rose px-5 py-2 text-xs font-semibold text-white hover:brightness-105 disabled:opacity-60"
            >
              {t.admin.settings.saveButton}
            </button>
            <button
              type="button"
              disabled={savingSettings}
              onClick={() => void handleSaveCountdown(true)}
              className="inline-flex min-h-[40px] items-center rounded-full border border-blush bg-white px-5 py-2 text-xs font-semibold text-ink-rose hover:bg-soft-pink disabled:opacity-60"
            >
              {t.admin.settings.clearButton}
            </button>
            {settingsFeedback && (
              <span className="text-xs font-semibold text-deep-rose">
                {settingsFeedback}
              </span>
            )}
          </div>
        </section>
      </main>

      {/* Details Modal */}
      {selectedResponse && (
        <ResponseDetailsModal
          response={selectedResponse}
          onClose={() => setSelectedResponse(null)}
          onToggleRead={handleToggleRead}
          onRequestDelete={(rec) => setDeleteTarget(rec)}
        />
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          role="alertdialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink-rose/40 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-sm rounded-3xl border border-blush bg-white p-6 text-center shadow-2xl">
            <h3 className="font-serif-display text-2xl font-semibold text-ink-rose">
              {t.admin.table.confirmDeleteTitle}
            </h3>
            <p className="mt-2 text-sm text-soft-text">
              {t.admin.table.confirmDeleteBody}
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="min-h-[40px] rounded-full border border-blush bg-white px-5 py-2 text-xs font-semibold text-ink-rose hover:bg-soft-pink"
              >
                {t.admin.table.cancelButton}
              </button>
              <button
                type="button"
                onClick={() => void handleConfirmDelete()}
                className="min-h-[40px] rounded-full bg-rose-600 px-5 py-2 text-xs font-semibold text-white hover:bg-rose-700"
              >
                {t.admin.table.confirmDeleteButton}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
