import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export default async function DashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth')
  }

  return (
    <main className="max-w-6xl mx-auto p-4">
      <div className="panel p-6 rounded-md">
        <h3 className="text-lg font-semibold">Wallet Balance</h3>
        <div className="text-3xl font-bold mt-4">$10,000.00</div>
      </div>

      <div className="mt-6 panel p-4 rounded-md">
        <h4 className="font-semibold">Open Positions</h4>
        <div className="mt-4 overflow-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-brand-muted">
              <tr>
                <th className="pb-2">Symbol</th>
                <th className="pb-2">Size</th>
                <th className="pb-2">Entry</th>
                <th className="pb-2">P&amp;L</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="py-1">BTC/USD</td>
                <td className="py-1">0.1</td>
                <td className="py-1">$45,000</td>
                <td className="py-1 text-green-400">+$120</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </main>
  )
}
