import type { createClient as createServerClient } from '@/lib/supabase/server'
import type { Profile, Wallet, Position, Order, Subscription, Notification, Watchlist } from '@/types/database'

// Derive the exact client type from createServerClient to avoid
// SupabaseClient generic signature mismatches between @supabase/ssr and @supabase/supabase-js versions.
type Client = Awaited<ReturnType<typeof createServerClient>>

export async function getProfile(supabase: Client, userId: string): Promise<Profile> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()
  if (error) throw error
  return data
}

export async function getWallet(supabase: Client, userId: string): Promise<Wallet | null> {
  const { data, error } = await supabase
    .from('wallets')
    .select('*')
    .eq('user_id', userId)
    .eq('currency', 'USD')
    .single()
  if (error && error.code !== 'PGRST116') throw error
  return data
}

export async function getOpenPositions(supabase: Client, userId: string): Promise<Position[]> {
  const { data, error } = await supabase
    .from('positions')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data ?? []
}

export async function getRecentOrders(
  supabase: Client,
  userId: string,
  limit = 20
): Promise<Order[]> {
  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit)
  if (error) throw error
  return data ?? []
}

export async function getActiveSubscription(
  supabase: Client,
  userId: string
): Promise<Subscription | null> {
  const { data, error } = await supabase
    .from('subscriptions')
    .select('*')
    .eq('user_id', userId)
    .eq('status', 'active')
    .order('created_at', { ascending: false })
    .limit(1)
    .single()
  if (error && error.code !== 'PGRST116') throw error
  return data
}

export async function getUnreadNotifications(
  supabase: Client,
  userId: string
): Promise<Notification[]> {
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .eq('user_id', userId)
    .eq('is_read', false)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data ?? []
}

export async function getWatchlist(supabase: Client, userId: string): Promise<Watchlist[]> {
  const { data, error } = await supabase
    .from('watchlists')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: true })
  if (error) throw error
  return data ?? []
}
