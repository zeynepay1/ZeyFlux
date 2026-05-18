import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import TradingChartClient from '@/components/trade/TradingChartClient'
import MarketWatch from '@/components/trade/MarketWatch'
import OrderBook from '@/components/trade/OrderBook'
import TradeHistory from '@/components/trade/TradeHistory'
import TerminalPanel from '@/components/trade/TerminalPanel'
import OrderEntry from '@/components/trade/OrderEntry'

export default async function TradePage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth')
  }

  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-12 gap-4">
          <aside className="col-span-3 space-y-3">
            <MarketWatch />
            <div className="panel p-2 text-xs text-brand-muted text-center">Market Depth</div>
          </aside>

          <main className="col-span-6">
            <div className="panel p-3">
              <TradingChartClient />
            </div>

            <TerminalPanel />

            <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="panel p-3">
                <TradeHistory />
              </div>
              <div className="panel p-3 text-xs text-brand-muted flex items-center justify-center">
                Orders / Positions
              </div>
            </div>
          </main>

          <aside className="col-span-3 space-y-3">
            <OrderEntry />
            <OrderBook />
          </aside>
        </div>
      </div>
    </div>
  )
}
