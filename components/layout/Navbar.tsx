'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Search, Globe, Menu, X } from 'lucide-react'

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <nav className="fixed top-0 w-full h-16 bg-brand-dark/80 backdrop-blur-md border-b border-brand-panel z-50 px-4 md:px-6 flex items-center justify-between">
      <div className="flex items-center gap-8">
        <Link href="/" className="flex items-center gap-2">
          <div className="text-2xl font-bold text-white tracking-tight">
            Zey<span className="text-brand-cyan">Flux</span>
          </div>
        </Link>

        <div className="hidden lg:flex items-center gap-6 text-sm font-medium text-brand-muted">
          <Link href="/trade" className="hover:text-brand-cyan transition">
            Buy Crypto
          </Link>
          <Link href="/dashboard" className="hover:text-brand-cyan transition">
            Markets
          </Link>
          <Link href="/trade" className="text-white hover:text-brand-cyan transition">
            Trade
          </Link>
          <Link href="#" className="hover:text-brand-cyan transition">
            Futures
          </Link>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button aria-label="Search" className="text-brand-muted hover:text-white hidden sm:block">
          <Search className="w-5 h-5" />
        </button>
        <button aria-label="Language" className="text-brand-muted hover:text-white hidden sm:block">
          <Globe className="w-5 h-5" />
        </button>

        <div className="h-4 w-px bg-brand-panel hidden sm:block" />

        <Link
          href="/auth"
          className="text-white font-medium text-sm hover:text-brand-cyan transition hidden sm:block"
        >
          Log In
        </Link>
        <Link
          href="/auth"
          className="bg-brand-cyan text-brand-dark font-bold text-sm px-4 py-2 rounded hover:bg-brand-cyanHover transition"
        >
          Sign Up
        </Link>

        <button
          aria-label="Toggle navigation menu"
          onClick={() => setMobileOpen((o) => !o)}
          className="text-white lg:hidden"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="lg:hidden absolute top-16 left-0 right-0 bg-brand-dark border-b border-brand-panel px-4 py-4 flex flex-col gap-4">
          <Link
            href="/trade"
            className="text-sm text-brand-muted hover:text-white transition"
            onClick={() => setMobileOpen(false)}
          >
            Buy Crypto
          </Link>
          <Link
            href="/dashboard"
            className="text-sm text-brand-muted hover:text-white transition"
            onClick={() => setMobileOpen(false)}
          >
            Markets
          </Link>
          <Link
            href="/trade"
            className="text-sm text-white hover:text-brand-cyan transition"
            onClick={() => setMobileOpen(false)}
          >
            Trade
          </Link>
          <div className="border-t border-brand-panel pt-3 flex gap-3">
            <Link
              href="/auth"
              className="flex-1 text-center py-2 text-sm text-white border border-brand-panel rounded hover:border-brand-cyan transition"
              onClick={() => setMobileOpen(false)}
            >
              Log In
            </Link>
            <Link
              href="/auth"
              className="flex-1 text-center py-2 text-sm bg-brand-cyan text-brand-dark font-bold rounded hover:bg-brand-cyanHover transition"
              onClick={() => setMobileOpen(false)}
            >
              Sign Up
            </Link>
          </div>
        </div>
      )}
    </nav>
  )
}
