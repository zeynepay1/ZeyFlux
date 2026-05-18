'use client'

import { useEffect, useRef } from 'react'
import { createChart, ColorType, type CandlestickData, type Time } from 'lightweight-charts'

const CHART_DATA: CandlestickData<Time>[] = [
  { time: '2023-12-18', open: 41000.5, high: 42000.0, low: 40500.0, close: 41500.2 },
  { time: '2023-12-19', open: 41500.2, high: 43000.0, low: 41000.0, close: 42800.5 },
  { time: '2023-12-20', open: 42800.5, high: 44000.0, low: 42500.0, close: 43200.0 },
  { time: '2023-12-21', open: 43200.0, high: 43500.0, low: 41800.0, close: 42000.0 },
  { time: '2023-12-22', open: 42000.0, high: 42500.0, low: 41500.0, close: 41800.0 },
  { time: '2023-12-23', open: 42800.5, high: 44800.0, low: 42500.0, close: 43200.0 },
  { time: '2023-12-24', open: 43200.0, high: 43500.0, low: 41800.0, close: 42040.0 },
  { time: '2023-12-25', open: 41000.5, high: 42000.0, low: 40500.0, close: 41500.2 },
  { time: '2023-12-26', open: 41570.2, high: 43000.0, low: 41400.0, close: 42800.5 },
  { time: '2023-12-27', open: 42800.5, high: 44000.0, low: 42500.0, close: 43200.0 },
]

export default function TradingChart() {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!containerRef.current) return

    const chart = createChart(containerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: '#0b0e11' },
        textColor: '#848E9C',
      },
      grid: {
        vertLines: { color: '#2b3139' },
        horzLines: { color: '#2b3139' },
      },
      width: containerRef.current.clientWidth,
      height: 400,
      timeScale: {
        timeVisible: true,
        secondsVisible: false,
      },
    })

    const series = chart.addCandlestickSeries({
      upColor: '#0ECB81',
      downColor: '#F6465D',
      borderVisible: false,
      wickUpColor: '#0ECB81',
      wickDownColor: '#F6465D',
    })

    series.setData(CHART_DATA)

    const handleResize = () => {
      if (containerRef.current) {
        chart.applyOptions({ width: containerRef.current.clientWidth })
      }
    }

    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
      chart.remove()
    }
  }, [])

  return (
    <div className="w-full flex flex-col bg-[#0b0e11]">
      <div ref={containerRef} className="w-full flex-1" />
    </div>
  )
}
