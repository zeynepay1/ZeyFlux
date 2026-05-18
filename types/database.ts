// ============================================================
// ZeyFlux — Database Types
// Auto-structured from supabase/migrations/001_initial_schema.sql
// ============================================================

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

// ---- Enum string literal types ----

export type KycStatus = 'pending' | 'submitted' | 'approved' | 'rejected'
export type UserRole = 'user' | 'admin' | 'moderator'
export type OrderSide = 'buy' | 'sell'
export type OrderType = 'market' | 'limit' | 'stop' | 'stop_limit'
export type OrderStatus =
  | 'pending'
  | 'open'
  | 'filled'
  | 'partially_filled'
  | 'cancelled'
  | 'rejected'
export type PositionSide = 'long' | 'short'
export type TransactionType =
  | 'deposit'
  | 'withdrawal'
  | 'trade_buy'
  | 'trade_sell'
  | 'fee'
  | 'bonus'
  | 'adjustment'
export type SubscriptionPlan = 'free' | 'starter' | 'pro' | 'enterprise'
export type SubscriptionStatus = 'active' | 'cancelled' | 'expired' | 'paused'
export type NotificationType = 'info' | 'success' | 'warning' | 'error' | 'trade' | 'system'

// ---- Database schema ----

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          username: string | null
          avatar_url: string | null
          bio: string | null
          country: string | null
          timezone: string
          kyc_status: KycStatus
          role: UserRole
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          username?: string | null
          avatar_url?: string | null
          bio?: string | null
          country?: string | null
          timezone?: string
          kyc_status?: KycStatus
          role?: UserRole
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          username?: string | null
          avatar_url?: string | null
          bio?: string | null
          country?: string | null
          timezone?: string
          kyc_status?: KycStatus
          role?: UserRole
          created_at?: string
          updated_at?: string
        }
      }
      wallets: {
        Row: {
          id: string
          user_id: string
          currency: string
          balance: number
          equity: number
          locked_balance: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          currency?: string
          balance?: number
          equity?: number
          locked_balance?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          currency?: string
          balance?: number
          equity?: number
          locked_balance?: number
          created_at?: string
          updated_at?: string
        }
      }
      orders: {
        Row: {
          id: string
          user_id: string
          symbol: string
          side: OrderSide
          order_type: OrderType
          status: OrderStatus
          quantity: number
          price: number | null
          stop_loss: number | null
          take_profit: number | null
          filled_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          symbol: string
          side: OrderSide
          order_type: OrderType
          status?: OrderStatus
          quantity: number
          price?: number | null
          stop_loss?: number | null
          take_profit?: number | null
          filled_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          symbol?: string
          side?: OrderSide
          order_type?: OrderType
          status?: OrderStatus
          quantity?: number
          price?: number | null
          stop_loss?: number | null
          take_profit?: number | null
          filled_at?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      positions: {
        Row: {
          id: string
          user_id: string
          symbol: string
          side: PositionSide
          quantity: number
          entry_price: number
          mark_price: number
          unrealized_pnl: number
          leverage: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          symbol: string
          side: PositionSide
          quantity: number
          entry_price: number
          mark_price?: number
          unrealized_pnl?: number
          leverage?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          symbol?: string
          side?: PositionSide
          quantity?: number
          entry_price?: number
          mark_price?: number
          unrealized_pnl?: number
          leverage?: number
          created_at?: string
          updated_at?: string
        }
      }
      transactions: {
        Row: {
          id: string
          user_id: string
          transaction_type: TransactionType
          amount: number
          currency: string
          reference: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          transaction_type: TransactionType
          amount: number
          currency?: string
          reference?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          transaction_type?: TransactionType
          amount?: number
          currency?: string
          reference?: string | null
          created_at?: string
        }
      }
      subscriptions: {
        Row: {
          id: string
          user_id: string
          plan: SubscriptionPlan
          status: SubscriptionStatus
          started_at: string
          expires_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          plan?: SubscriptionPlan
          status?: SubscriptionStatus
          started_at?: string
          expires_at?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          plan?: SubscriptionPlan
          status?: SubscriptionStatus
          started_at?: string
          expires_at?: string | null
          created_at?: string
        }
      }
      notifications: {
        Row: {
          id: string
          user_id: string
          title: string
          message: string
          type: NotificationType
          is_read: boolean
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title: string
          message: string
          type?: NotificationType
          is_read?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          title?: string
          message?: string
          type?: NotificationType
          is_read?: boolean
          created_at?: string
        }
      }
      watchlists: {
        Row: {
          id: string
          user_id: string
          symbol: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          symbol: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          symbol?: string
          created_at?: string
        }
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
  }
}

// ---- Convenience row type aliases ----

export type Profile      = Database['public']['Tables']['profiles']['Row']
export type Wallet       = Database['public']['Tables']['wallets']['Row']
export type Order        = Database['public']['Tables']['orders']['Row']
export type Position     = Database['public']['Tables']['positions']['Row']
export type Transaction  = Database['public']['Tables']['transactions']['Row']
export type Subscription = Database['public']['Tables']['subscriptions']['Row']
export type Notification = Database['public']['Tables']['notifications']['Row']
export type Watchlist    = Database['public']['Tables']['watchlists']['Row']

// ---- Insert type aliases ----

export type ProfileInsert      = Database['public']['Tables']['profiles']['Insert']
export type WalletInsert       = Database['public']['Tables']['wallets']['Insert']
export type OrderInsert        = Database['public']['Tables']['orders']['Insert']
export type PositionInsert     = Database['public']['Tables']['positions']['Insert']
export type TransactionInsert  = Database['public']['Tables']['transactions']['Insert']
export type SubscriptionInsert = Database['public']['Tables']['subscriptions']['Insert']
export type NotificationInsert = Database['public']['Tables']['notifications']['Insert']
export type WatchlistInsert    = Database['public']['Tables']['watchlists']['Insert']
