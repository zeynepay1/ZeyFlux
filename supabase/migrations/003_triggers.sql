-- =============================================================
-- ZeyFlux — Migration 003: Functions & Triggers
-- Run AFTER 002_rls_policies.sql
-- =============================================================

-- =============================================================
-- FUNCTION: handle_updated_at()
-- Automatically sets updated_at = NOW() before any UPDATE.
-- SECURITY DEFINER: runs as owner to bypass RLS on self-updates.
-- SET search_path: prevents search path injection attacks.
-- =============================================================
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- Apply to all tables that have updated_at
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER trg_wallets_updated_at
  BEFORE UPDATE ON public.wallets
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER trg_orders_updated_at
  BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER trg_positions_updated_at
  BEFORE UPDATE ON public.positions
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();


-- =============================================================
-- FUNCTION: handle_new_user()
-- Fires after a row is inserted into auth.users.
-- Creates:
--   1. profiles row           (application identity)
--   2. default USD wallet     ($10,000 demo balance)
--   3. free subscription row
--   4. welcome notification
--
-- SECURITY DEFINER: this function runs as its owner (postgres),
-- bypassing RLS so it can insert into tables that the new user
-- does not yet have permission to write (they aren't authenticated yet).
--
-- SET search_path = public: prevents a malicious search_path
-- injection from redirecting table lookups to a different schema.
-- =============================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  generated_username TEXT;
BEGIN
  -- Build a username: lowercase email prefix + 8-char UUID fragment
  -- The UUID fragment makes it collision-resistant without a retry loop
  generated_username :=
    LOWER(SPLIT_PART(NEW.email, '@', 1))
    || '_'
    || SUBSTRING(gen_random_uuid()::TEXT, 1, 8);

  -- 1. Create the user's profile
  INSERT INTO public.profiles (id, email, username)
  VALUES (NEW.id, NEW.email, generated_username);

  -- 2. Create the default USD demo wallet with $10,000 starting balance
  INSERT INTO public.wallets (user_id, currency, balance, equity)
  VALUES (NEW.id, 'USD', 10000.00, 10000.00);

  -- 3. Create the initial free subscription
  INSERT INTO public.subscriptions (user_id, plan, status)
  VALUES (NEW.id, 'free', 'active');

  -- 4. Send welcome notification
  INSERT INTO public.notifications (user_id, title, message, type)
  VALUES (
    NEW.id,
    'Welcome to ZeyFlux!',
    'Your account has been created. You have $10,000 in demo funds to start trading. Head to the terminal to place your first trade.',
    'success'
  );

  RETURN NEW;

EXCEPTION
  -- Log to Postgres log but do not block the signup if something fails
  WHEN OTHERS THEN
    RAISE WARNING 'handle_new_user() failed for user %: %', NEW.id, SQLERRM;
    RETURN NEW;
END;
$$;

-- Attach to auth.users — fires once after every new signup
CREATE TRIGGER trg_on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();


-- =============================================================
-- GRANT: ensure the trigger function can be executed by postgres
-- This is typically implicit in Supabase but explicit is safer
-- =============================================================
GRANT EXECUTE ON FUNCTION public.handle_updated_at()  TO postgres;
GRANT EXECUTE ON FUNCTION public.handle_new_user()    TO postgres;
