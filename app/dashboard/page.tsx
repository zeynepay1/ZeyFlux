import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getProfile, getWallet, getOpenPositions } from '@/lib/supabase/queries'

export default async function DashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth')
  }

  const [profile, wallet, positions] = await Promise.all([
    getProfile(supabase, user.id),
    getWallet(supabase, user.id),
    getOpenPositions(supabase, user.id),
  ])

  const balance = wallet ? wallet.balance.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }) : '$0.00'

  const equity = wallet ? wallet.equity.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }) : '$0.00'

  return (
    <main className="max-w-6xl mx-auto p-4 space-y-6">
      <div className="panel p-6 rounded-md">
        <p className="text-sm text-brand-muted">
          Welcome back, {profile.username ?? profile.email}
        </p>
        <div className="mt-4 grid grid-cols-2 gap-6">
          <div>
            <p className="text-xs text-brand-muted uppercase tracking-wider">Balance</p>
            <p className="text-3xl font-bold mt-1">{balance}</p>
          </div>
          <div>
            <p className="text-xs text-brand-muted uppercase tracking-wider">Equity</p>
            <p className="text-3xl font-bold mt-1">{equity}</p>
          </div>
        </div>
      </div>

      <div className="panel p-4 rounded-md">
        <h4 className="font-semibold mb-4">Open Positions</h4>
        {positions.length === 0 ? (
          <p className="text-sm text-brand-muted py-6 text-center">
            No open positions. Head to the terminal to place your first trade.
          </p>
        ) : (
          <div className="overflow-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-brand-muted">
                <tr>
                  <th className="pb-2">Symbol</th>
                  <th className="pb-2">Side</th>
                  <th className="pb-2">Size</th>
                  <th className="pb-2">Entry</th>
                  <th className="pb-2">Mark</th>
                  <th className="pb-2">P&amp;L</th>
                </tr>
              </thead>
              <tbody>
                {positions.map((pos) => (
                  <tr key={pos.id}>
                    <td className="py-1 font-medium">{pos.symbol}</td>
                    <td className={`py-1 capitalize ${pos.side === 'long' ? 'text-green-400' : 'text-red-400'}`}>
                      {pos.side}
                    </td>
                    <td className="py-1">{pos.quantity}</td>
                    <td className="py-1">${pos.entry_price.toFixed(2)}</td>
                    <td className="py-1">${pos.mark_price.toFixed(2)}</td>
                    <td className={`py-1 ${pos.unrealized_pnl >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                      {pos.unrealized_pnl >= 0 ? '+' : ''}${pos.unrealized_pnl.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  )
}
