export type Language = 'en' | 'hi' | 'mr';

export interface QuizAnswersPayload {
  q1?: string;
  q2?: string;
  q3?: string;
  q4?: string;
}

export interface ApologyResponseRecord {
  id: string;
  visitor_session_id: string | null;
  language: Language;
  answer_1: string;
  answer_2: string;
  answer_3: string;
  personal_message: string | null;
  quiz_answers: QuizAnswersPayload | null;
  created_at: string;
  is_read: boolean;
}

export interface NotificationLogRecord {
  id: string;
  response_id: string;
  recipient: string;
  status: 'sent' | 'failed' | 'pending';
  provider_message_id: string | null;
  error_message?: string | null;
  created_at: string;
}

export interface SiteSettingRecord {
  id: string;
  setting_key: string;
  setting_value: string | null;
  updated_at: string;
}

export interface VisitorSessionState {
  token: string;
  expiresAt: string;
}

export type MusicPlayerStatus =
  | 'idle'
  | 'loading'
  | 'ready'
  | 'playing'
  | 'paused'
  | 'error';
