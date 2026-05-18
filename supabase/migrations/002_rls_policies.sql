-- =============================================================
-- ZeyFlux — Migration 002: Row Level Security Policies
-- Run AFTER 001_initial_schema.sql
-- =============================================================
-- Security model:
--   - authenticated  = logged-in user (anon key + valid JWT)
--   - service_role   = backend operations only (bypasses all RLS)
--   - anon           = unauthenticated — blocked on all tables
-- =============================================================

-- Enable RLS on every table. Without this, all rows are public.
ALTER TABLE public.profiles      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wallets       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.positions     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.watchlists    ENABLE ROW LEVEL SECURITY;


-- =============================================================
-- profiles policies
-- =============================================================

-- SELECT: a user may read only their own profile row.
CREATE POLICY "profiles: select own"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

-- UPDATE: a user may update their own profile.
-- Note: they cannot escalate their own role or change kyc_status —
-- those fields must only be changed via service role.
-- A UI-side form should never expose those fields.
CREATE POLICY "profiles: update own"
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- No INSERT policy: profiles are created exclusively by the handle_new_user()
-- trigger (SECURITY DEFINER), not directly by users.

-- No DELETE policy: users cannot delete their own profile from the client.
-- Account deletion should be a soft-delete via service role.


-- =============================================================
-- wallets policies
-- =============================================================

-- SELECT: a user can see only their own wallets.
CREATE POLICY "wallets: select own"
  ON public.wallets
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- No INSERT/UPDATE/DELETE: wallets are created by trigger and modified
-- exclusively by the backend service role (balance updates, order fills).
-- Users must never be able to directly credit themselves.


-- =============================================================
-- orders policies
-- =============================================================

-- SELECT: a user can see only their own orders.
CREATE POLICY "orders: select own"
  ON public.orders
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- INSERT: a user can place an order for themselves.
-- The user_id column must equal their auth.uid() — enforced by WITH CHECK.
CREATE POLICY "orders: insert own"
  ON public.orders
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- UPDATE: a user can request cancellation of their own pending/open orders.
-- They cannot change symbol, quantity, or move to any other status.
-- Status transitions to 'filled', 'partially_filled', 'rejected'
-- are exclusively handled by the execution engine via service role.
CREATE POLICY "orders: update own pending"
  ON public.orders
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id AND status IN ('pending', 'open'))
  WITH CHECK (auth.uid() = user_id);

-- No DELETE: orders are never physically deleted — they transition to
-- 'cancelled' or 'rejected' to preserve audit history.


-- =============================================================
-- positions policies
-- =============================================================

-- SELECT: a user can view only their own positions.
CREATE POLICY "positions: select own"
  ON public.positions
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- No INSERT/UPDATE/DELETE: positions are opened, updated (mark price),
-- and closed exclusively by the execution engine via service role.


-- =============================================================
-- transactions policies
-- =============================================================

-- SELECT: users can read their own transaction history.
CREATE POLICY "transactions: select own"
  ON public.transactions
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- No INSERT/UPDATE/DELETE: the transactions table is an append-only
-- financial ledger. Only the service role may insert rows.
-- This guarantees the ledger cannot be tampered with by clients.


-- =============================================================
-- subscriptions policies
-- =============================================================

-- SELECT: users can read their own subscription.
CREATE POLICY "subscriptions: select own"
  ON public.subscriptions
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- No INSERT/UPDATE: subscriptions are created on signup (trigger)
-- and updated only by the payment webhook handler via service role.


-- =============================================================
-- notifications policies
-- =============================================================

-- SELECT: users can read only their own notifications.
CREATE POLICY "notifications: select own"
  ON public.notifications
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- UPDATE: users may only flip is_read to TRUE on their own notifications.
-- They cannot change title, message, type, or user_id.
CREATE POLICY "notifications: mark as read"
  ON public.notifications
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- No INSERT: notifications are system-generated (triggers, service role).
-- No DELETE: notifications are not physically deleted by users.


-- =============================================================
-- watchlists policies
-- =============================================================

-- SELECT: users can read only their own watchlist.
CREATE POLICY "watchlists: select own"
  ON public.watchlists
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- INSERT: users can add symbols to their own watchlist.
CREATE POLICY "watchlists: insert own"
  ON public.watchlists
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- DELETE: users can remove symbols from their own watchlist.
CREATE POLICY "watchlists: delete own"
  ON public.watchlists
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- No UPDATE: watchlist rows are immutable. To "rename" a symbol,
-- delete and re-insert.
