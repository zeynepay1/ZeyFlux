'use client'

import dynamic from 'next/dynamic'

const TradingChart = dynamic(() => import('./TradingChart'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[400px] bg-[#0b0e11] flex items-center justify-center text-brand-muted text-sm">
      Loading chart...
    </div>
  ),
})

export default function TradingChartClient() {
  return <TradingChart />
}
