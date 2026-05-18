'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import Button from '@/components/ui/Button'

export default function OrderEntry() {
  const [side, setSide] = useState<'buy' | 'sell'>('buy')
  const [size, setSize] = useState('0.01')
  const [price, setPrice] = useState('')
  const [stop, setStop] = useState('')
  const [take, setTake] = useState('')

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const type = price ? `limit @ ${price}` : 'market'
    toast.success(`${side.toUpperCase()} ${size} BTC — ${type} order placed`)
  }

  return (
    <div className="panel w-full max-w-sm p-3">
      <div className="flex items-center gap-2 mb-3">
        <button
          onClick={() => setSide('sell')}
          className={`flex-1 py-1.5 rounded-md text-sm font-semibold transition ${
            side === 'sell' ? 'bg-red-600 text-white' : 'bg-white/5 text-brand-muted hover:text-white'
          }`}
        >
          SELL
        </button>
        <button
          onClick={() => setSide('buy')}
          className={`flex-1 py-1.5 rounded-md text-sm font-semibold transition ${
            side === 'buy'
              ? 'bg-green-600 text-white'
              : 'bg-white/5 text-brand-muted hover:text-white'
          }`}
        >
          BUY
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-2 text-sm">
        <div>
          <label className="text-xs text-[#BEC7CB]">Size (BTC)</label>
          <input
            value={size}
            onChange={(e) => setSize(e.target.value)}
            className="w-full bg-transparent border border-[#222629] rounded-md px-2 py-2 text-xs"
          />
        </div>

        <div>
          <label className="text-xs text-[#BEC7CB]">Price (optional)</label>
          <input
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="Market order"
            className="w-full bg-transparent border border-[#222629] rounded-md px-2 py-2 text-xs placeholder:text-brand-muted"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-xs text-[#BEC7CB]">Stop Loss</label>
            <input
              value={stop}
              onChange={(e) => setStop(e.target.value)}
              className="w-full bg-transparent border border-[#222629] rounded-md px-2 py-2 text-xs"
            />
          </div>
          <div>
            <label className="text-xs text-[#BEC7CB]">Take Profit</label>
            <input
              value={take}
              onChange={(e) => setTake(e.target.value)}
              className="w-full bg-transparent border border-[#222629] rounded-md px-2 py-2 text-xs"
            />
          </div>
        </div>

        <Button
          type="submit"
          fullWidth
          variant={side === 'buy' ? 'primary' : 'danger'}
          className="mt-1"
        >
          {side === 'buy' ? 'BUY' : 'SELL'} {price ? 'Limit' : 'Market'}
        </Button>
      </form>
    </div>
  )
}
