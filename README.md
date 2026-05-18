# ZeyFlux

Professional crypto trading platform — built with Next.js App Router, TypeScript, Tailwind CSS, and Supabase.

## Stack

- **Next.js** (App Router)
- **TypeScript** (strict mode)
- **Tailwind CSS**
- **Supabase** (auth + database)
- **Vercel** (deployment)

## Setup

1. Copy `.env.local.example` to `.env.local` and fill in your Supabase credentials:

```bash
cp .env.local.example .env.local
```

2. Install dependencies:

```bash
npm install
```

3. Run the development server:

```bash
npm run dev
```

## Environment Variables

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase anon/public key |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role key (server-side admin operations only) |

## Project Structure

```
app/
  (auth)/auth/        ← Authentication pages
  dashboard/          ← Protected dashboard
  trade/              ← Protected trading terminal
  page.tsx            ← Public landing page

components/
  ui/                 ← Reusable primitive components
  layout/             ← Navbar, Footer
  trade/              ← Trading terminal components

lib/
  supabase/           ← Supabase client factories
  utils.ts            ← Shared utilities (cn, etc.)

types/                ← Shared TypeScript types
middleware.ts         ← Route protection + session refresh
```
