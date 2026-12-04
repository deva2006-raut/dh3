import { en } from './en';
import { hi } from './hi';
import { mr } from './mr';
import type { Language } from '../types';

export const translations = {
  en,
  hi,
  mr,
} as const;

export type TranslationSchema = typeof en;

export function getTranslation(lang: Language): TranslationSchema {
  return translations[lang] as unknown as TranslationSchema;
}

export const LANGUAGE_OPTIONS: Array<{ code: Language; nativeLabel: string; shortLabel: string }> = [
  { code: 'en', nativeLabel: 'English', shortLabel: 'EN' },
  { code: 'hi', nativeLabel: 'हिंदी', shortLabel: 'हिं' },
  { code: 'mr', nativeLabel: 'मराठी', shortLabel: 'म' },
];
