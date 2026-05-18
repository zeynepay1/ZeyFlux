'use client'

import { useState } from 'react'
import Card from '@/components/ui/Card'
import LoginForm from './components/LoginForm'
import RegisterForm from './components/RegisterForm'

export default function AuthPage() {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin')

  return (
    <div className="min-h-screen flex items-center justify-center bg-[radial-gradient(ellipse_at_top_right,_#0b122033,_transparent)] p-6">
      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Branding panel */}
        <Card
          variant="glass"
          className="p-8 animate-fade-in hidden md:flex flex-col justify-center"
        >
          <div className="text-3xl font-bold mb-2">
            Zey<span className="text-brand-cyan">Flux</span>
          </div>
          <p className="text-brand-muted mt-2 leading-relaxed">
            Professional crypto trading terminal. Sign in or create your account to start trading.
          </p>
          <ul className="mt-8 space-y-3">
            {['Real-time market data', 'Advanced charting tools', 'Copy trading & algo bots'].map(
              (feature) => (
                <li key={feature} className="flex items-center gap-3 text-sm text-brand-muted">
                  <div className="w-1.5 h-1.5 rounded-full bg-brand-cyan flex-shrink-0" />
                  {feature}
                </li>
              )
            )}
          </ul>
        </Card>

        {/* Auth form panel */}
        <Card variant="glass" className="p-8 animate-slide-in">
          <div className="flex items-center justify-between mb-6">
            <div className="text-lg font-semibold">
              {mode === 'signin' ? 'Sign In' : 'Create Account'}
            </div>
            <div className="flex items-center gap-1">
              <button
                className={`px-3 py-1.5 rounded text-sm transition ${
                  mode === 'signin'
                    ? 'bg-white/10 text-white'
                    : 'text-brand-muted hover:text-white'
                }`}
                onClick={() => setMode('signin')}
              >
                Sign In
              </button>
              <button
                className={`px-3 py-1.5 rounded text-sm transition ${
                  mode === 'signup'
                    ? 'bg-white/10 text-white'
                    : 'text-brand-muted hover:text-white'
                }`}
                onClick={() => setMode('signup')}
              >
                Sign Up
              </button>
            </div>
          </div>

          {mode === 'signin' ? <LoginForm /> : <RegisterForm />}
        </Card>
      </div>
    </div>
  )
}
