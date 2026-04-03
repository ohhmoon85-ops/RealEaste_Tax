'use client'

import { useState } from 'react'
import { cn, parseAmount, formatNumber } from '@/lib/utils'

interface Props {
  label: string
  value: number
  onChange: (value: number) => void
  placeholder?: string
  hint?: string
  required?: boolean
  className?: string
}

export function AmountInput({
  label,
  value,
  onChange,
  placeholder = '금액 입력',
  hint,
  required,
  className,
}: Props) {
  const [focused, setFocused] = useState(false)
  const displayValue = focused ? (value === 0 ? '' : value.toString()) : (value === 0 ? '' : formatNumber(value))

  return (
    <div className={cn('space-y-1.5', className)}>
      <label className="label">
        {label}
        {required && <span className="ml-0.5 text-red-500">*</span>}
      </label>
      <div className="relative">
        <input
          type="text"
          inputMode="numeric"
          value={displayValue}
          placeholder={placeholder}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onChange={(e) => {
            const num = parseAmount(e.target.value)
            onChange(num)
          }}
          className="input-field pr-10"
        />
        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-400">원</span>
      </div>
      {value > 0 && (
        <p className="text-xs text-blue-600 font-medium">
          {formatAmountLabel(value)}
        </p>
      )}
      {hint && <p className="text-xs text-gray-500">{hint}</p>}
    </div>
  )
}

function formatAmountLabel(amount: number): string {
  if (amount >= 100_000_000) {
    const eok = Math.floor(amount / 100_000_000)
    const man = Math.round((amount % 100_000_000) / 10_000)
    return man === 0 ? `${eok}억원` : `${eok}억 ${man.toLocaleString()}만원`
  }
  if (amount >= 10_000) {
    return `${Math.round(amount / 10_000).toLocaleString()}만원`
  }
  return `${amount.toLocaleString()}원`
}
