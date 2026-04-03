import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** 금액을 한국 원화 형식으로 포맷 */
export function formatKRW(amount: number): string {
  return new Intl.NumberFormat('ko-KR', {
    style: 'currency',
    currency: 'KRW',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

/** 억/만원 단위 표시 */
export function formatKRWShort(amount: number): string {
  if (amount >= 100_000_000) {
    const eok = Math.floor(amount / 100_000_000)
    const man = Math.round((amount % 100_000_000) / 10_000)
    if (man === 0) return `${eok.toLocaleString()}억원`
    return `${eok.toLocaleString()}억 ${man.toLocaleString()}만원`
  }
  if (amount >= 10_000) {
    return `${Math.round(amount / 10_000).toLocaleString()}만원`
  }
  return `${amount.toLocaleString()}원`
}

/** 퍼센트 포맷 */
export function formatPercent(rate: number): string {
  return `${(rate * 100).toFixed(1)}%`
}

/** 입력값에서 숫자만 추출 */
export function parseAmount(value: string): number {
  const cleaned = value.replace(/[^0-9]/g, '')
  return cleaned ? parseInt(cleaned, 10) : 0
}

/** 숫자를 콤마 형식으로 */
export function formatNumber(value: number): string {
  return value.toLocaleString('ko-KR')
}
