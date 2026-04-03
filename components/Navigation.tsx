'use client'

import React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { Calculator, Home, Menu, X, Stethoscope, Zap, Play } from 'lucide-react'
import { cn } from '@/lib/utils'

const navLinks: { href: string; label: string; icon: React.ElementType; highlight?: boolean }[] = [
  { href: '/demo', label: '데모', icon: Play, highlight: true },
  { href: '/diagnosis', label: '비과세 진단', icon: Stethoscope },
  { href: '/calculator', label: '세금 계산기', icon: Calculator },
  { href: '/pricing', label: '요금제', icon: Zap },
]

export function Navigation() {
  const pathname = usePathname()
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <nav className="fixed top-0 z-50 w-full border-b border-gray-100 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600">
            <Home className="h-4 w-4 text-white" />
          </div>
          <span className="text-lg font-bold text-gray-900">
            PropTax <span className="text-blue-600">AI</span>
          </span>
        </Link>

        {/* Desktop Links */}
        <div className="hidden items-center gap-1 sm:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                'flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                pathname === link.href
                  ? 'bg-blue-50 text-blue-700'
                  : link.highlight
                  ? 'text-blue-600 hover:bg-blue-50'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900',
              )}
            >
              <link.icon className="h-4 w-4" />
              {link.label}
              {link.highlight && (
                <span className="rounded-full bg-blue-100 px-1.5 py-0.5 text-[10px] font-bold text-blue-600 leading-none">
                  NEW
                </span>
              )}
            </Link>
          ))}
        </div>

        {/* CTA + Mobile menu */}
        <div className="flex items-center gap-2">
          <Link href="/calculator" className="hidden btn-primary sm:inline-flex">
            무료로 계산하기
          </Link>
          <button
            className="rounded-lg p-2 text-gray-600 hover:bg-gray-50 sm:hidden"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="메뉴"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="border-t border-gray-100 bg-white px-4 py-3 sm:hidden">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className={cn(
                'flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium',
                pathname === link.href
                  ? 'bg-blue-50 text-blue-700'
                  : link.highlight
                  ? 'text-blue-600'
                  : 'text-gray-700',
              )}
            >
              <link.icon className="h-4 w-4" />
              {link.label}
              {link.highlight && (
                <span className="rounded-full bg-blue-100 px-1.5 py-0.5 text-[10px] font-bold text-blue-600 leading-none">
                  NEW
                </span>
              )}
            </Link>
          ))}
          <Link
            href="/calculator"
            onClick={() => setMenuOpen(false)}
            className="btn-primary mt-2 w-full"
          >
            무료로 계산하기
          </Link>
        </div>
      )}
    </nav>
  )
}
