# ZeyFlux

A frontend demo of a crypto trading interface built with Next.js, TypeScript, and Supabase.

## Overview

ZeyFlux presents a trading-platform-style interface with a landing page, authentication-related routes, and a protected trading screen. Trading and market displays are illustrative UI interactions, not a connection to a live exchange.

## Features

- Landing page and trading dashboard UI.
- Supabase authentication client and protected route integration.
- Market watch, chart, order book, trade history, and order-entry interface.
- Simulated market and order-book values, static chart data, and local UI feedback.

**Demo scope:** Market values and order-book entries are generated in the browser; chart data is static. Submitting an order displays confirmation in the interface and does not execute a real trade. Landing-page signup feedback is also local UI behavior.

## Tech Stack

- Next.js App Router
- React
- TypeScript
- Tailwind CSS
- Supabase
- Lightweight Charts
- Vercel deployment configuration

## Getting Started

Requirements: Node.js and npm.

```bash
git clone https://github.com/zeynepay1/ZeyFlux.git
cd ZeyFlux
cp .env.local.example .env.local
npm install
npm run dev
```

Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local` to configure Supabase integration.

> **Security:** Keep `.env.local` out of version control. Never expose a Supabase service-role key in browser code or commit real credentials. The example environment file contains placeholders. The existing commit history contains no confirmed real credential values, but a separate secret scanner should be used for exhaustive verification.

## Usage

Open the local development URL printed by Next.js. Explore the landing page and protected trading interface. The displayed market information and order interactions are demo behavior only; this project does not place live trades.

## Project Structure

- `app/` — App Router pages, layouts, and styles
- `app/(auth)/` — authentication routes
- `app/dashboard/` — dashboard route
- `app/trade/` — trading interface route
- `components/` — shared UI and trading components
- `lib/supabase/` — Supabase client setup
- `supabase/` — Supabase project and migrations
- `types/` — shared TypeScript types
- `public/` — static assets
