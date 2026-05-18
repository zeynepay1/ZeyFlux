export type Market = {
  symbol: string
  price: number
  change: number
}

export type Trade = {
  id: number
  side: 'buy' | 'sell'
  price: number
  amount: number
}
