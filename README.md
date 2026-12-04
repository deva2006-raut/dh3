# Our Little Apology ❤️

*A Little Website, A Thousand Feelings...*

A private, multilingual (`English`, `हिंदी`, `मराठी`), mobile-first romantic apology web application built with **React, TypeScript, Vite, Tailwind CSS, Framer Motion, Supabase, and Resend**.

---

## Project Structure

- `public/images/d1.jpg` — Supplied personal photograph
- `src/sections/` — All 15 interactive story sections (`Welcome` through `FinalWords`)
- `src/translations/` — Complete `en`, `hi`, and `mr` translations
- `src/admin/` — Private owner dashboard (`/admin`) protected by Supabase Auth + RLS
- `src/components/` — Visitor password gate, persistent YouTube music bar, navigation, photo frame, and 404 page
- `supabase/migrations/` — PostgreSQL schema & Row Level Security policies
- `supabase/functions/` — Protected Edge Functions (`verify-visitor-password`, `validate-visitor-session`, `submit-response`, `retry-notification`)

---

## Setup & Deployment

### 1. Frontend Environment Variables

Copy `.env.example` to `.env.local` (for local dev) and configure the same keys in Vercel:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

### 2. Supabase Database & Security

1. Run the SQL migration in `supabase/migrations/20261204000001_initial_schema.sql` using the Supabase SQL Editor or `supabase db push`.
2. In **Supabase Authentication -> Providers -> Email**, disable public signups ("Allow new users to sign up" = OFF) so there is no public admin registration.
3. Create your owner admin user manually in **Supabase Authentication -> Users -> Add user**, then register that user in `public.admin_users`:

```sql
insert into public.admin_users (user_id, email)
values ('<OWNER_USER_UUID>', '<OWNER_EMAIL>');
```

### 3. Supabase Edge Function Secrets & Deployment

Set your private secrets on Supabase (never put these in `VITE_*` variables):

```bash
supabase secrets set \
  VISITOR_ACCESS_PASSWORD="your-chosen-private-password" \
  VISITOR_SESSION_SECRET="replace-with-a-32-plus-char-random-secret" \
  RESEND_API_KEY="re_xxxxxxxxxxxxxxxxxxxxxxxx" \
  OWNER_NOTIFICATION_EMAIL="owner@example.com" \
  RESEND_FROM_EMAIL="Our Little Apology <onboarding@resend.dev>" \
  PUBLIC_SITE_URL="https://your-domain.vercel.app"
```

Deploy all Edge Functions:

```bash
supabase functions deploy verify-visitor-password --no-verify-jwt
supabase functions deploy validate-visitor-session --no-verify-jwt
supabase functions deploy submit-response --no-verify-jwt
supabase functions deploy retry-notification
```

> Note: `verify-visitor-password`, `validate-visitor-session`, and `submit-response` accept the project's anon key and validate the HMAC-signed visitor session token against `public.visitor_sessions` internally, while `retry-notification` verifies the admin's Supabase Auth JWT.

### 4. Local Development & Production Build

```bash
npm install
npm run dev
npm run build
```

### 5. Vercel Deployment

Connect the repository to Vercel, add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in **Project Settings -> Environment Variables**, and deploy. `vercel.json` is preconfigured with SPA routing, `X-Robots-Tag: noindex, nofollow, noarchive`, and security headers.
