import './globals.css'
import { Metadata } from 'next'
import { Inter } from 'next/font/google'
import ToasterClient from './providers/ToasterClient'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'

const inter = Inter({
  subsets: ['latin'],
  weight: ['300', '400', '500', '700'],
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'ZeyFlux | Pro Trading Terminal',
  description: 'Professional crypto trading platform with copy trading, algo bots, and real-time market data.',
  icons: { icon: '/favicon.ico' },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} bg-[#0e1014] text-[#EAECEF] antialiased`}>
        <Navbar />
        <main className="pt-16 min-h-[calc(100vh-64px)]">{children}</main>
        <Footer />
        <ToasterClient />
      </body>
    </html>
  )
}
