'use client'

import { useState } from 'react'
import { Calculator, Info, ChevronDown, ChevronUp } from 'lucide-react'
import { cn, formatKRW, formatKRWShort, formatPercent } from '@/lib/utils'
import { calculateCapitalGainsTax } from '@/lib/taxEngine'
import type { TaxCalculatorInput, TaxCalculatorResult } from '@/lib/types'
import { AmountInput } from '@/components/AmountInput'
import { DisclaimerBanner } from '@/components/DisclaimerBanner'
import Link from 'next/link'

const PROPERTY_TYPES = [
  {
    id: 'house' as const,
    label: '아파트 / 연립 / 단독',
    sub: '원룸(다가구·다세대) 포함',
    badge: '주택',
    badgeColor: 'bg-green-100 text-green-700',
  },
  {
    id: 'officetel_resi' as const,
    label: '주거용 오피스텔',
    sub: '실거주 목적으로 사용 중',
    badge: '주택 유사',
    badgeColor: 'bg-amber-100 text-amber-700',
  },
  {
    id: 'officetel_comm' as const,
    label: '업무용 오피스텔',
    sub: '임대·사무용으로 등록',
    badge: '비주택',
    badgeColor: 'bg-gray-100 text-gray-600',
  },
]

const DEFAULT_FORM: TaxCalculatorInput = {
  propertyType: 'house',
  acquisitionPrice: 0,
  salePrice: 0,
  necessaryExpenses: 0,
  acquisitionDate: '',
  saleDate: new Date().toISOString().split('T')[0],
  residencePeriodMonths: 0,
  houseCount: 1,
  isAdjustmentArea: false,
  isAdjustmentAreaAtAcquisition: false,
  isTemporaryTwoHouse: false,
  isInheritedHouse: false,
}

export function CalculatorClient() {
  const [form, setForm] = useState<TaxCalculatorInput>(DEFAULT_FORM)
  const [result, setResult] = useState<TaxCalculatorResult | null>(null)
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const update = <K extends keyof TaxCalculatorInput>(key: K, value: TaxCalculatorInput[K]) => {
    setForm((f) => ({ ...f, [key]: value }))
    setResult(null)
  }

  const handleCalculate = () => {
    setError(null)

    if (!form.acquisitionDate || !form.saleDate) {
      setError('취득일과 양도(예정)일을 입력해주세요.')
      return
    }
    if (form.acquisitionPrice <= 0) {
      setError('취득가액을 입력해주세요.')
      return
    }
    if (form.salePrice <= 0) {
      setError('양도가액을 입력해주세요.')
      return
    }
    if (new Date(form.saleDate) <= new Date(form.acquisitionDate)) {
      setError('양도일은 취득일보다 이후여야 합니다.')
      return
    }

    const calc = calculateCapitalGainsTax(form)
    setResult(calc)

    setTimeout(() => {
      document.getElementById('result-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 100)
  }

  return (
    <div className="space-y-4">
      {/* Form */}
      <div className="card space-y-5">
        <h2 className="text-base font-semibold text-gray-900 flex items-center gap-2">
          <Calculator className="h-4 w-4 text-blue-600" />
          기본 정보 입력
        </h2>

        {/* Property type selector */}
        <div>
          <label className="label">부동산 유형 <span className="text-red-500">*</span></label>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {PROPERTY_TYPES.map((pt) => (
              <button
                key={pt.id}
                type="button"
                onClick={() => update('propertyType', pt.id)}
                className={cn(
                  'flex flex-col rounded-xl border-2 p-3 text-left transition-all',
                  form.propertyType === pt.id
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-100 bg-white hover:border-gray-200',
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-900">{pt.label}</span>
                  <span className={cn('rounded-full px-2 py-0.5 text-[10px] font-semibold', pt.badgeColor)}>
                    {pt.badge}
                  </span>
                </div>
                <span className="mt-0.5 text-xs text-gray-500">{pt.sub}</span>
              </button>
            ))}
          </div>

          {/* 유형별 안내 박스 */}
          {form.propertyType === 'officetel_resi' && (
            <div className="mt-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 leading-relaxed">
              <strong>주거용 오피스텔</strong>은 실거주 여부·건축물대장 용도에 따라 주택 수 포함 여부가 달라집니다.
              주택으로 인정되면 비과세 적용이 가능하지만, 판단이 복잡하므로 계산 결과는 참고용으로만 활용하고 세무사 확인을 받으시기 바랍니다.
            </div>
          )}
          {form.propertyType === 'officetel_comm' && (
            <div className="mt-2 rounded-xl border border-gray-200 bg-gray-50 p-3 text-xs text-gray-700 leading-relaxed">
              <strong>업무용 오피스텔</strong>은 세법상 주택이 아니므로 <strong>1세대 1주택 비과세가 적용되지 않습니다.</strong>
              일반 양도소득세(6~45%)와 장기보유특별공제(최대 30%)가 적용됩니다.
              주택 수에도 포함되지 않습니다.
            </div>
          )}
        </div>

        {/* Prices */}
        <div className="grid gap-4 sm:grid-cols-2">
          <AmountInput
            label="취득가액"
            value={form.acquisitionPrice}
            onChange={(v) => update('acquisitionPrice', v)}
            placeholder="300,000,000"
            hint="실제 매입 금액"
            required
          />
          <AmountInput
            label="양도(예정)가액"
            value={form.salePrice}
            onChange={(v) => update('salePrice', v)}
            placeholder="500,000,000"
            hint="예상 매도 금액"
            required
          />
        </div>

        <AmountInput
          label="필요경비"
          value={form.necessaryExpenses}
          onChange={(v) => update('necessaryExpenses', v)}
          placeholder="10,000,000"
          hint="취득세, 중개수수료, 수리비 등 (없으면 0)"
        />

        {/* Dates */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">
              취득일 <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              value={form.acquisitionDate}
              onChange={(e) => update('acquisitionDate', e.target.value)}
              className="input-field"
              max={form.saleDate || undefined}
            />
          </div>
          <div>
            <label className="label">
              양도(예정)일 <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              value={form.saleDate}
              onChange={(e) => update('saleDate', e.target.value)}
              className="input-field"
            />
          </div>
        </div>

        {/* House count — 업무용 오피스텔은 주택 수 무관 */}
        {form.propertyType !== 'officetel_comm' && (
          <div>
            <label className="label">
              양도 시 보유 주택 수 <span className="text-red-500">*</span>
            </label>
            <p className="mb-2 text-xs text-gray-500">본인 + 배우자 합산 (오피스텔 포함)</p>
            <div className="grid grid-cols-4 gap-2">
              {[1, 2, 3, 4].map((n) => (
                <button
                  key={n}
                  onClick={() => update('houseCount', n)}
                  className={cn(
                    'rounded-xl border-2 py-2.5 text-sm font-medium transition-all',
                    form.houseCount === n
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-gray-100 bg-white text-gray-700 hover:border-gray-200',
                  )}
                >
                  {n}{n === 4 ? '+' : ''}주택
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Toggles */}
        <div className="space-y-3">
          {form.propertyType !== 'officetel_comm' && (
            <ToggleOption
              checked={form.isAdjustmentAreaAtAcquisition}
              onChange={(v) => update('isAdjustmentAreaAtAcquisition', v)}
              label="취득 당시 조정대상지역"
              desc="취득 시점 기준 — 서울 전역, 경기 일부 지역"
            />
          )}
          {form.houseCount === 2 && form.propertyType !== 'officetel_comm' && (
            <ToggleOption
              checked={form.isTemporaryTwoHouse}
              onChange={(v) => update('isTemporaryTwoHouse', v)}
              label="일시적 2주택 특례 해당"
              desc="신규 주택 취득 후 3년 이내 종전 주택 양도"
            />
          )}
        </div>

        {/* Advanced */}
        <button
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700"
        >
          {showAdvanced ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          추가 옵션
        </button>

        {showAdvanced && (
          <div className="space-y-4 rounded-xl border border-gray-100 bg-gray-50 p-4">
            <div>
              <label className="label">
                실거주 기간 (개월)
              </label>
              <input
                type="number"
                value={form.residencePeriodMonths || ''}
                onChange={(e) => update('residencePeriodMonths', parseInt(e.target.value) || 0)}
                placeholder="24"
                min="0"
                className="input-field"
              />
              <p className="mt-1 text-xs text-gray-500">
                1세대 1주택 장기보유특별공제 최대 적용을 위해 거주 기간 입력 필요
              </p>
            </div>
            <ToggleOption
              checked={form.isAdjustmentArea}
              onChange={(v) => update('isAdjustmentArea', v)}
              label="현재 조정대상지역"
              desc="양도 시점 기준"
            />
          </div>
        )}

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <button
          onClick={handleCalculate}
          className="btn-primary w-full justify-center py-4 text-base"
        >
          <Calculator className="h-5 w-5" />
          양도소득세 계산하기
        </button>
      </div>

      {/* Result */}
      {result && (
        <div id="result-section" className="space-y-4">
          {/* Main result */}
          <div className={cn(
            'rounded-2xl border-2 p-6',
            result.isExempt
              ? 'border-green-200 bg-green-50'
              : 'border-blue-100 bg-white',
          )}>
            <div className="text-center">
              {result.isExempt ? (
                <>
                  <div className="text-4xl font-bold text-green-600">비과세</div>
                  <p className="mt-2 text-sm text-green-700">{result.exemptReason}</p>
                </>
              ) : (
                <>
                  <p className="text-sm text-gray-500">예상 납부 세액 (양도세 + 지방소득세)</p>
                  <div className="mt-1 text-4xl font-bold text-gray-900">
                    {formatKRW(result.totalTax)}
                  </div>
                  <p className="mt-1 text-sm text-gray-500">
                    실효세율 {formatPercent(result.effectiveTaxRate)}
                  </p>
                </>
              )}
            </div>
          </div>

          {/* Net proceeds */}
          {!result.isExempt && (
            <div className="card">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">세후 실수령액</span>
                <span className="text-lg font-bold text-blue-600">
                  {formatKRW(result.netProceeds)}
                </span>
              </div>
            </div>
          )}

          {/* Breakdown */}
          {!result.isExempt && (
            <div className="card">
              <h3 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Info className="h-4 w-4 text-gray-400" />
                계산 상세 내역
              </h3>
              <div className="space-y-2 text-sm">
                <Row label="양도가액" value={formatKRW(form.salePrice)} />
                <Row label="취득가액" value={`- ${formatKRW(form.acquisitionPrice)}`} />
                <Row label="필요경비" value={`- ${formatKRW(form.necessaryExpenses)}`} />
                <Divider />
                <Row label="양도차익" value={formatKRWShort(result.capitalGain)} bold />
                {result.longTermDeductionAmount > 0 && (
                  <Row
                    label={`장기보유특별공제 (${formatPercent(result.longTermDeductionRate)})`}
                    value={`- ${formatKRWShort(result.longTermDeductionAmount)}`}
                    sub={`보유 ${result.holdingPeriodYears}년`}
                  />
                )}
                <Row label="기본공제" value={`- ${formatKRW(result.basicDeduction)}`} />
                <Divider />
                <Row label="과세표준" value={formatKRWShort(result.taxableAmount)} bold />
                <Row
                  label={`양도소득세 (${formatPercent(result.taxRate)}${result.surchargeRate > 0 ? ` + ${formatPercent(result.surchargeRate)} 중과` : ''})`}
                  value={formatKRW(result.incomeTax)}
                />
                <Row label="지방소득세 (10%)" value={formatKRW(result.localIncomeTax)} />
                <Divider />
                <Row label="총 납부세액" value={formatKRW(result.totalTax)} bold accent />
              </div>
            </div>
          )}

          {/* Warnings */}
          {result.warnings.length > 0 && (
            <div className="rounded-xl border border-amber-100 bg-amber-50 p-4">
              <p className="text-xs font-medium text-amber-800 mb-2">주의사항</p>
              <ul className="space-y-1">
                {result.warnings.map((w, i) => (
                  <li key={i} className="flex items-start gap-1.5 text-xs text-amber-700">
                    <span className="mt-0.5 shrink-0">•</span>
                    {w}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Disclaimer */}
          <DisclaimerBanner />

          {/* CTA */}
          <div className="card text-center">
            <p className="text-sm font-medium text-gray-900">
              절세 방법이 궁금하신가요?
            </p>
            <p className="mt-1 text-xs text-gray-500">
              AI 절세 시나리오 비교로 최적의 매도 시기를 찾아보세요
            </p>
            <Link href="/pricing" className="btn-primary mt-3 inline-flex">
              Pro 플랜 알아보기
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}

function Row({
  label,
  value,
  bold,
  accent,
  sub,
}: {
  label: string
  value: string
  bold?: boolean
  accent?: boolean
  sub?: string
}) {
  return (
    <div className="flex items-start justify-between gap-2">
      <div>
        <span className={cn('text-gray-600', bold && 'font-medium text-gray-900')}>
          {label}
        </span>
        {sub && <span className="ml-1 text-xs text-gray-400">({sub})</span>}
      </div>
      <span className={cn('shrink-0', bold && 'font-semibold', accent && 'text-blue-600 font-bold')}>
        {value}
      </span>
    </div>
  )
}

function Divider() {
  return <div className="border-t border-gray-100 my-1" />
}

function ToggleOption({
  checked,
  onChange,
  label,
  desc,
}: {
  checked: boolean
  onChange: (v: boolean) => void
  label: string
  desc: string
}) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-gray-100 bg-white p-3 hover:border-gray-200 transition-colors">
      <div className="relative mt-0.5 shrink-0">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="sr-only"
        />
        <div className={cn(
          'h-5 w-9 rounded-full transition-colors',
          checked ? 'bg-blue-600' : 'bg-gray-200',
        )}>
          <div className={cn(
            'h-4 w-4 rounded-full bg-white shadow transition-transform mx-0.5 mt-0.5',
            checked ? 'translate-x-4' : 'translate-x-0',
          )} />
        </div>
      </div>
      <div>
        <p className="text-sm font-medium text-gray-900">{label}</p>
        <p className="text-xs text-gray-500">{desc}</p>
      </div>
    </label>
  )
}
