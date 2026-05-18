-- =============================================================
-- ZeyFlux — Migration 001: Initial Schema
-- Run this FIRST in Supabase SQL Editor
-- =============================================================

-- Enable pgcrypto for gen_random_uuid() (safe no-op if already enabled)
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- =============================================================
-- TABLE: profiles
-- Extends auth.users with application-level data.
-- One row per user. Created automatically on signup via trigger.
-- =============================================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id          UUID        PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email       TEXT        NOT NULL,
  username    TEXT        UNIQUE,
  avatar_url  TEXT,
  bio         TEXT,
  country     TEXT,
  timezone    TEXT        NOT NULL DEFAULT 'UTC',
  kyc_status  TEXT        NOT NULL DEFAULT 'pending'
              CHECK (kyc_status IN ('pending', 'submitted', 'approved', 'rejected')),
  role        TEXT        NOT NULL DEFAULT 'user'
              CHECK (role IN ('user', 'admin', 'moderator')),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.profiles IS
  'Application-level user data extending auth.users. Never access auth.users directly from the app.';

-- =============================================================
-- TABLE: wallets
-- Simulated per-currency balances. One USD wallet created on signup.
-- balance   = available funds (can be spent)
-- equity    = balance + unrealized PnL from open positions
-- locked    = funds held as margin for open orders
-- =============================================================
CREATE TABLE IF NOT EXISTS public.wallets (
  id              UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID        NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  currency        TEXT        NOT NULL DEFAULT 'USD',
  balance         NUMERIC(20, 8) NOT NULL DEFAULT 0 CHECK (balance >= 0),
  equity          NUMERIC(20, 8) NOT NULL DEFAULT 0,
  locked_balance  NUMERIC(20, 8) NOT NULL DEFAULT 0 CHECK (locked_balance >= 0),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, currency)
);

COMMENT ON TABLE public.wallets IS
  'Simulated trading wallet. NUMERIC(20,8) supports crypto precision and large USD values.';
COMMENT ON COLUMN public.wallets.balance IS 'Spendable balance.';
COMMENT ON COLUMN public.wallets.equity IS 'balance + unrealized PnL across all open positions.';
COMMENT ON COLUMN public.wallets.locked_balance IS 'Margin held for open orders/positions.';

-- =============================================================
-- TABLE: orders
-- Every order a user places. Append-friendly — only status changes.
-- Market orders: price IS NULL
-- Limit/Stop: price IS NOT NULL
-- =============================================================
CREATE TABLE IF NOT EXISTS public.orders (
  id           UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      UUID        NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  symbol       TEXT        NOT NULL,
  side         TEXT        NOT NULL CHECK (side IN ('buy', 'sell')),
  order_type   TEXT        NOT NULL CHECK (order_type IN ('market', 'limit', 'stop', 'stop_limit')),
  status       TEXT        NOT NULL DEFAULT 'pending'
               CHECK (status IN ('pending', 'open', 'filled', 'partially_filled', 'cancelled', 'rejected')),
  quantity     NUMERIC(20, 8) NOT NULL CHECK (quantity > 0),
  price        NUMERIC(20, 8) CHECK (price > 0),          -- NULL = market order
  stop_loss    NUMERIC(20, 8) CHECK (stop_loss > 0),
  take_profit  NUMERIC(20, 8) CHECK (take_profit > 0),
  filled_at    TIMESTAMPTZ,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.orders IS
  'Immutable order record. Status transitions handled by backend service role only.';

-- =============================================================
-- TABLE: positions
-- Open simulated positions. Created when an order fills.
-- unrealized_pnl CAN be negative (losing position).
-- =============================================================
CREATE TABLE IF NOT EXISTS public.positions (
  id              UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID        NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  symbol          TEXT        NOT NULL,
  side            TEXT        NOT NULL CHECK (side IN ('long', 'short')),
  quantity        NUMERIC(20, 8) NOT NULL CHECK (quantity > 0),
  entry_price     NUMERIC(20, 8) NOT NULL CHECK (entry_price > 0),
  mark_price      NUMERIC(20, 8) NOT NULL DEFAULT 0 CHECK (mark_price >= 0),
  unrealized_pnl  NUMERIC(20, 8) NOT NULL DEFAULT 0,     -- intentionally no sign constraint
  leverage        INTEGER     NOT NULL DEFAULT 1 CHECK (leverage BETWEEN 1 AND 125),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.positions IS
  'Open positions. mark_price and unrealized_pnl updated by the pricing engine.';

-- =============================================================
-- TABLE: transactions
-- Append-only financial ledger. NEVER UPDATE OR DELETE a row here.
-- Positive amount = credit. Negative amount = debit.
-- =============================================================
CREATE TABLE IF NOT EXISTS public.transactions (
  id                UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id           UUID        NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  transaction_type  TEXT        NOT NULL
                    CHECK (transaction_type IN (
                      'deposit', 'withdrawal',
                      'trade_buy', 'trade_sell',
                      'fee', 'bonus', 'adjustment'
                    )),
  amount            NUMERIC(20, 8) NOT NULL,
  currency          TEXT        NOT NULL DEFAULT 'USD',
  reference         TEXT,   -- order id, payment id, or free-text note
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
  -- No updated_at: this table is a financial ledger and must be immutable
);

COMMENT ON TABLE public.transactions IS
  'Immutable financial ledger. No updates or deletes ever. Only INSERTs via service role.';

-- =============================================================
-- TABLE: subscriptions
-- One active row per user (may have historical cancelled rows).
-- Future phases: integrate with Stripe webhook to update this.
-- =============================================================
CREATE TABLE IF NOT EXISTS public.subscriptions (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID        NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  plan        TEXT        NOT NULL DEFAULT 'free'
              CHECK (plan IN ('free', 'starter', 'pro', 'enterprise')),
  status      TEXT        NOT NULL DEFAULT 'active'
              CHECK (status IN ('active', 'cancelled', 'expired', 'paused')),
  started_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at  TIMESTAMPTZ,    -- NULL = no expiry (free plan)
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.subscriptions IS
  'User subscription tracking. Updated by payment webhook via service role.';

-- =============================================================
-- TABLE: notifications
-- In-app notification inbox. Users can read + mark as read.
-- All inserts are system-generated (trigger or service role).
-- =============================================================
CREATE TABLE IF NOT EXISTS public.notifications (
  id         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID        NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title      TEXT        NOT NULL,
  message    TEXT        NOT NULL,
  type       TEXT        NOT NULL DEFAULT 'info'
             CHECK (type IN ('info', 'success', 'warning', 'error', 'trade', 'system')),
  is_read    BOOLEAN     NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.notifications IS
  'In-app notifications. Only backend/triggers may insert; users may mark as read.';

-- =============================================================
-- TABLE: watchlists
-- Per-user symbol lists. Simple symbol strings (e.g. "BTC/USDT").
-- UNIQUE(user_id, symbol) prevents duplicate entries.
-- =============================================================
CREATE TABLE IF NOT EXISTS public.watchlists (
  id         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID        NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  symbol     TEXT        NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, symbol)
);

COMMENT ON TABLE public.watchlists IS
  'User-curated symbol watchlists.';


-- =============================================================
-- INDEXES
-- =============================================================

-- wallets
-- Reason: every wallet lookup is by user_id (profile page, dashboard)
CREATE INDEX IF NOT EXISTS idx_wallets_user_id
  ON public.wallets (user_id);

-- orders — composite index first for the most common query pattern
-- Reason: dashboard "my open/pending orders" query
CREATE INDEX IF NOT EXISTS idx_orders_user_status
  ON public.orders (user_id, status);

-- Reason: filtering all orders for a user regardless of status
CREATE INDEX IF NOT EXISTS idx_orders_user_id
  ON public.orders (user_id);

-- Reason: market-wide order lookup by symbol (future order book aggregation)
CREATE INDEX IF NOT EXISTS idx_orders_symbol
  ON public.orders (symbol);

-- Reason: chronological order history pagination
CREATE INDEX IF NOT EXISTS idx_orders_created_at
  ON public.orders (created_at DESC);

-- positions
-- Reason: "my open positions" is the most common dashboard query
CREATE INDEX IF NOT EXISTS idx_positions_user_id
  ON public.positions (user_id);

-- Reason: looking up a specific position by symbol (e.g. "do I already own BTC?")
CREATE INDEX IF NOT EXISTS idx_positions_user_symbol
  ON public.positions (user_id, symbol);

-- transactions
-- Reason: all transaction history for a user
CREATE INDEX IF NOT EXISTS idx_transactions_user_id
  ON public.transactions (user_id);

-- Reason: reverse-chronological transaction history pagination
CREATE INDEX IF NOT EXISTS idx_transactions_created_at
  ON public.transactions (user_id, created_at DESC);

-- subscriptions
-- Reason: "is this user on a paid plan?" — checked on many API routes
CREATE INDEX IF NOT EXISTS idx_subscriptions_user_status
  ON public.subscriptions (user_id, status);

-- notifications
-- Reason: unread notification badge count (most frequent query)
CREATE INDEX IF NOT EXISTS idx_notifications_user_unread
  ON public.notifications (user_id, is_read);

-- Reason: notification inbox pagination
CREATE INDEX IF NOT EXISTS idx_notifications_user_created
  ON public.notifications (user_id, created_at DESC);

-- watchlists
-- Reason: loading a user's watchlist on the trading terminal
CREATE INDEX IF NOT EXISTS idx_watchlists_user_id
  ON public.watchlists (user_id);
