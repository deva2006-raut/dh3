/**
 * Editable Project Configuration
 * ------------------------------
 * Customize the photo path, YouTube song, optional countdown target date,
 * and editable content overrides without digging through component code.
 */
export const siteConfig = {
  siteName: 'Our Little Apology',
  mainPhoto: {
    src: '/images/d1.jpg',
    fallbackAlt: 'Someone special',
  },
  memoryPhotos: [
    '/images/d1.jpg',
    '/images/dh4.jpg',
    '/images/dh5.jpg',
    '/images/dh6.jpg',
  ],
  music: {
    localAudioSrc: '/assets/our-song.m4a',
    youtubeVideoId: '9VlTRGJvsik',
    youtubeShareUrl: 'https://youtu.be/9VlTRGJvsik?si=-0XUMwx-Ytg3EEMO',
    songTitle: 'TAKKNA — VIPULL ft. TANVI',
    thumbnailUrl: 'https://i.ytimg.com/vi/9VlTRGJvsik/hqdefault.jpg',
  },
  /**
   * Special Day Countdown target ISO string (local or with timezone offset),
   * e.g. '2026-12-25T00:00:00'.
   * Leave as null so no fake date is invented; can also be updated dynamically
   * from the private Admin Dashboard (stored in Supabase `site_settings`).
   */
  defaultCountdownDate: null as string | null,
  defaultCountdownLabel: null as string | null,
  /**
   * Optional custom override for Section 15 Final Words.
   * Keep null to use the built-in localized message in en / hi / mr.
   */
  finalWordsOverride: null as string | null,
} as const;
