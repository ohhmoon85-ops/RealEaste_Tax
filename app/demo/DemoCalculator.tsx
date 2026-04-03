'use client'

import { useState } from 'react'
import { CheckCircle2, XCircle, AlertCircle, ChevronRight } from 'lucide-react'
import { calculateCapitalGainsTax } from '@/lib/taxEngine'
import type { TaxCalculatorInput, TaxCalculatorResult } from '@/lib/types'
import { AmountInput } from '@/components/AmountInput'
import { DisclaimerBanner } from '@/components/DisclaimerBanner'
import { cn, formatKRW, formatKRWShort, formatPercent } from '@/lib/utils'

interface DemoCase {
  id: string
  title: string
  badge: string
  badgeColor: string
  desc: string
  input: TaxCalculatorInput
}

export function DemoCalculator({ cases }: { cases: DemoCase[] }) {
  const [selected, setSelected] = useState<string | null>(null)
  const [form, setForm] = useState<TaxCalculatorInput>({ ...cases[0].input, propertyType: 'house' })
  const [result, setResult] = useState<TaxCalculatorResult | null>(null)
  const [mode, setMode] = useState<'case' | 'custom'>('case')

  const loadCase = (c: DemoCase) => {
    setSelected(c.id)
    setForm(c.input)
    setResult(calculateCapitalGainsTax(c.input))
    setMode('case')
  }

  const handleCustomCalc = () => {
    if (!form.acquisitionDate || !form.saleDate || form.acquisitionPrice <= 0 || form.salePrice <= 0) return
    setResult(calculateCapitalGainsTax(form))
    setMode('custom')
  }

  const update = <K extends keyof TaxCalculatorInput>(key: K, value: TaxCalculatorInput[K]) => {
    setForm((f) => ({ ...f, [key]: value }))
    setResult(null)
    setSelected(null)
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2 lg:gap-6">
      {/* Left: Input */}
      <div className="space-y-4">
        {/* Case selector */}
        <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
          <p className="mb-3 text-xs font-medium text-gray-500">사례 선택</p>
          <div className="flex flex-col gap-2">
            {cases.map((c) => (
              <button
                key={c.id}
                onClick={() => loadCase(c)}
                className={cn(
                  'flex items-center justify-between rounded-xl border-2 px-3 py-2.5 text-left transition-all',
                  selected === c.id
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-100 hover:border-gray-200',
                )}
              >
                <div>
                  <p className="text-sm font-medium text-gray-900">{c.title}</p>
                  <p className="text-xs text-gray-500">{c.desc}</p>
                </div>
                <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${c.badgeColor}`}>
                  {c.badge}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Custom input */}
        <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
          <p className="mb-3 text-xs font-medium text-gray-500">직접 입력</p>
          <div className="space-y-3">
            <div className="grid grid-cols-1 gap-3 xs:grid-cols-2 sm:grid-cols-2">
              <AmountInput
                label="취득가액"
                value={form.acquisitionPrice}
                onChange={(v) => update('acquisitionPrice', v)}
              />
              <AmountInput
                label="양도가액"
                value={form.salePrice}
                onChange={(v) => update('salePrice', v)}
              />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="label">취득일</label>
                <input
                  type="date"
                  value={form.acquisitionDate}
                  onChange={(e) => update('acquisitionDate', e.target.value)}
                  className="input-field"
                />
              </div>
              <div>
                <label className="label">양도(예정)일</label>
                <input
                  type="date"
                  value={form.saleDate}
                  onChange={(e) => update('saleDate', e.target.value)}
                  className="input-field"
                />
              </div>
            </div>
            <div>
              <label className="label">보유 주택 수</label>
              <div className="grid grid-cols-4 gap-2">
                {[1, 2, 3, 4].map((n) => (
                  <button
                    key={n}
                    onClick={() => update('houseCount', n)}
                    className={cn(
                      'rounded-xl border-2 py-2 text-sm font-medium transition-all',
                      form.houseCount === n
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-gray-100 bg-white text-gray-700',
                    )}
                  >
                    {n}{n === 4 ? '+' : ''}채
                  </button>
                ))}
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={form.isAdjustmentAreaAtAcquisition}
                onChange={(e) => update('isAdjustmentAreaAtAcquisition', e.target.checked)}
                className="rounded"
              />
              취득 당시 조정대상지역
            </label>
            {form.houseCount >= 1 && (
              <label className="flex items-center gap-2 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={form.isTemporaryTwoHouse}
                  onChange={(e) => update('isTemporaryTwoHouse', e.target.checked)}
                  className="rounded"
                />
                일시적 2주택 특례
              </label>
            )}
            <button
              onClick={handleCustomCalc}
              disabled={!form.acquisitionDate || !form.saleDate || form.acquisitionPrice <= 0 || form.salePrice <= 0}
              className="btn-primary w-full justify-center disabled:opacity-40"
            >
              계산하기
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Right: Result */}
      <div>
        {!result ? (
          <div className="flex h-full min-h-[300px] items-center justify-center rounded-2xl border-2 border-dashed border-gray-200 bg-white">
            <div className="text-center text-gray-400">
              <p className="text-sm">왼쪽에서 사례를 선택하거나</p>
              <p className="text-sm">직접 입력 후 계산하기를 클릭하세요</p>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {/* Status */}
            <div className={cn(
              'rounded-2xl border-2 p-5 text-center',
              result.isExempt ? 'border-green-200 bg-green-50' : 'border-gray-100 bg-white shadow-sm',
            )}>
              {result.isExempt ? (
                <>
                  <CheckCircle2 className="mx-auto h-10 w-10 text-green-500" />
                  <p className="mt-2 text-2xl font-bold text-green-700">비과세</p>
                  <p className="mt-1 text-sm text-green-600">{result.exemptReason}</p>
                  <p className="mt-3 text-xs text-gray-500">양도소득세 납부 없음</p>
                </>
              ) : (
                <>
                  {result.warnings.some(w => w.includes('비과세')) ? (
                    <AlertCircle className="mx-auto h-10 w-10 text-amber-500" />
                  ) : (
                    <XCircle className="mx-auto h-10 w-10 text-blue-500" />
                  )}
                  <p className="mt-2 text-sm text-gray-500">예상 납부 세액</p>
                  <p className="text-3xl font-bold text-gray-900">{formatKRW(result.totalTax)}</p>
                  <p className="mt-1 text-xs text-gray-500">실효세율 {formatPercent(result.effectiveTaxRate)}</p>
                </>
              )}
            </div>

            {/* Net proceeds */}
            {!result.isExempt && (
              <div className="flex items-center justify-between rounded-xl border border-gray-100 bg-white px-4 py-3 shadow-sm">
                <span className="text-sm text-gray-500">세후 실수령액</span>
                <span className="text-base font-bold text-blue-600">{formatKRW(result.netProceeds)}</span>
              </div>
            )}

            {/* Breakdown */}
            {!result.isExempt && (
              <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
                <p className="mb-3 text-xs font-semibold text-gray-700">계산 내역</p>
                <div className="space-y-1.5 text-xs">
                  <Row label="양도차익" value={formatKRWShort(result.capitalGain)} />
                  {result.longTermDeductionAmount > 0 && (
                    <Row
                      label={`장기보유특별공제 (${formatPercent(result.longTermDeductionRate)})`}
                      value={`- ${formatKRWShort(result.longTermDeductionAmount)}`}
                    />
                  )}
                  <Row label="기본공제" value={`- ${formatKRW(result.basicDeduction)}`} />
                  <div className="border-t border-gray-100 pt-1.5">
                    <Row label="과세표준" value={formatKRWShort(result.taxableAmount)} bold />
                  </div>
                  <Row
                    label={`양도소득세 (${formatPercent(result.taxRate)})`}
                    value={formatKRW(result.incomeTax)}
                  />
                  <Row label="지방소득세 (10%)" value={formatKRW(result.localIncomeTax)} />
                  <div className="border-t border-gray-100 pt-1.5">
                    <Row label="총 납부세액" value={formatKRW(result.totalTax)} bold accent />
                  </div>
                </div>
              </div>
            )}

            {/* Warnings */}
            {result.warnings.length > 0 && (
              <div className="rounded-xl border border-amber-100 bg-amber-50 p-3">
                {result.warnings.map((w, i) => (
                  <p key={i} className="text-xs text-amber-700">• {w}</p>
                ))}
              </div>
            )}

            <DisclaimerBanner compact />
          </div>
        )}
      </div>
    </div>
  )
}

function Row({ label, value, bold, accent }: { label: string; value: string; bold?: boolean; accent?: boolean }) {
  return (
    <div className="flex justify-between gap-2">
      <span className={cn('text-gray-600', bold && 'font-semibold text-gray-900')}>{label}</span>
      <span className={cn('shrink-0', bold && 'font-semibold', accent && 'font-bold text-blue-600')}>{value}</span>
    </div>
  )
}
