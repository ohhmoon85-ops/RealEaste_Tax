'use client'

import { useState } from 'react'
import { CheckCircle2, XCircle, AlertCircle, ChevronRight, RotateCcw, Calculator, Sparkles, FileText, Clock, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import { diagnoseTaxExemption } from '@/lib/taxEngine'
import type { PropertyType } from '@/lib/types'
import { DisclaimerBanner } from '@/components/DisclaimerBanner'

type Step = number

interface DiagnosisState {
  propertyType: PropertyType
  houseCount: number
  isTemporaryTwoHouse: boolean
  holdingYears: number
  residenceYears: number
  isAdjustmentAreaAtAcquisition: boolean
  salePrice: number
}

const initialState: DiagnosisState = {
  propertyType: 'house',
  houseCount: 1,
  isTemporaryTwoHouse: false,
  holdingYears: 0,
  residenceYears: 0,
  isAdjustmentAreaAtAcquisition: false,
  salePrice: 0,
}

export function DiagnosisClient() {
  const [step, setStep] = useState<Step>(0)
  const [data, setData] = useState<DiagnosisState>(initialState)

  // 업무용 오피스텔은 총 2단계 (유형 선택 → 즉시 결과)
  const totalSteps = data.propertyType === 'officetel_comm' ? 1 : 5

  const goNext = () => setStep((s) => Math.min(s + 1, totalSteps))
  const goPrev = () => setStep((s) => Math.max(s - 1, 0))

  const result = step === totalSteps ? diagnoseTaxExemption(data) : null

  const progress = (step / totalSteps) * 100

  return (
    <div>
      {/* Progress */}
      {step < totalSteps && (
        <div className="mb-6">
          <div className="flex items-center justify-between text-sm text-gray-500 mb-2">
            <span>질문 {step + 1} / {totalSteps}</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="h-2 rounded-full bg-gray-100">
            <div
              className="h-full rounded-full bg-blue-500 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Steps */}
      {step === 0 && (
        <StepCard
          title="어떤 부동산을 양도할 예정인가요?"
          subtitle="유형에 따라 적용되는 세법이 다릅니다"
        >
          <div className="space-y-2">
            {[
              {
                id: 'house' as PropertyType,
                label: '아파트 / 연립 / 단독주택',
                sub: '원룸(다가구·다세대) 포함 — 주택 비과세 규정 적용',
                badge: '주택',
                badgeColor: 'bg-green-100 text-green-700',
              },
              {
                id: 'officetel_resi' as PropertyType,
                label: '주거용 오피스텔',
                sub: '실거주 목적으로 사용 중 — 비과세 가능하나 복잡',
                badge: '주택 유사',
                badgeColor: 'bg-amber-100 text-amber-700',
              },
              {
                id: 'officetel_comm' as PropertyType,
                label: '업무용 오피스텔',
                sub: '임대·사무용 등록 — 비과세 없음, 일반세율 적용',
                badge: '비주택',
                badgeColor: 'bg-gray-100 text-gray-600',
              },
            ].map((opt) => (
              <button
                key={opt.id}
                onClick={() => {
                  setData((d) => ({ ...d, propertyType: opt.id }))
                  goNext()
                }}
                className={cn(
                  'flex w-full items-center justify-between rounded-xl border-2 p-3.5 text-left transition-all',
                  data.propertyType === opt.id
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-100 bg-white hover:border-gray-200',
                )}
              >
                <div>
                  <p className="text-sm font-medium text-gray-900">{opt.label}</p>
                  <p className="mt-0.5 text-xs text-gray-500">{opt.sub}</p>
                </div>
                <span className={cn('ml-2 shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold', opt.badgeColor)}>
                  {opt.badge}
                </span>
              </button>
            ))}
          </div>
        </StepCard>
      )}

      {step === 1 && data.propertyType !== 'officetel_comm' && (
        <StepCard
          title="현재 보유 중인 주택은 몇 채인가요?"
          subtitle="본인 + 배우자 합산 기준 (주거용 오피스텔 포함)"
        >
          <div className="grid grid-cols-3 gap-3">
            {[1, 2, 3].map((n) => (
              <button
                key={n}
                onClick={() => {
                  setData((d) => ({ ...d, houseCount: n, isTemporaryTwoHouse: false }))
                  if (n === 2) {
                    // 2주택이면 일시적 2주택 여부 추가 질문 필요 → next step 처리
                  }
                  if (n !== 2) goNext()
                }}
                className={cn(
                  'rounded-xl border-2 p-4 text-center transition-all',
                  data.houseCount === n
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-100 bg-white hover:border-gray-200',
                )}
              >
                <div className="text-2xl font-bold text-gray-900">{n}{n === 3 ? '+' : ''}</div>
                <div className="mt-1 text-xs text-gray-500">
                  {n === 1 ? '1주택' : n === 2 ? '2주택' : '3주택 이상'}
                </div>
              </button>
            ))}
          </div>

          {data.houseCount === 2 && (
            <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50 p-4">
              <p className="text-sm font-medium text-blue-900">
                일시적 2주택 특례에 해당하나요?
              </p>
              <p className="mt-1 text-xs text-gray-500">
                신규 주택 취득 후 3년 이내 종전 주택 양도 시 1주택으로 간주
              </p>
              <div className="mt-3 flex gap-2">
                <button
                  onClick={() => { setData(d => ({ ...d, isTemporaryTwoHouse: true })); goNext() }}
                  className="flex-1 rounded-lg border border-blue-200 bg-white py-2 text-sm font-medium text-blue-700 hover:bg-blue-100"
                >
                  해당됨
                </button>
                <button
                  onClick={() => { setData(d => ({ ...d, isTemporaryTwoHouse: false })); goNext() }}
                  className="flex-1 rounded-lg border border-gray-200 bg-white py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  해당 안됨
                </button>
              </div>
            </div>
          )}

          {data.houseCount !== 2 && (
            <button onClick={goNext} className="btn-primary mt-4 w-full">
              다음 <ChevronRight className="h-4 w-4" />
            </button>
          )}
        </StepCard>
      )}

      {step === 2 && data.propertyType !== 'officetel_comm' && (
        <StepCard
          title="취득할 때 조정대상지역이었나요?"
          subtitle="취득일 기준 조정대상지역 여부 (서울 전역, 경기 일부 등)"
        >
          <div className="grid grid-cols-2 gap-3">
            <ChoiceButton
              selected={data.isAdjustmentAreaAtAcquisition === true}
              onClick={() => { setData(d => ({ ...d, isAdjustmentAreaAtAcquisition: true })); goNext() }}
              label="예, 조정지역"
              sub="거주 2년 필요"
              accent
            />
            <ChoiceButton
              selected={data.isAdjustmentAreaAtAcquisition === false}
              onClick={() => { setData(d => ({ ...d, isAdjustmentAreaAtAcquisition: false })); goNext() }}
              label="아니오"
              sub="거주 조건 없음"
            />
          </div>
          <NavButtons onBack={goPrev} />
        </StepCard>
      )}

      {step === 3 && data.propertyType !== 'officetel_comm' && (
        <StepCard
          title="보유 기간은 얼마나 되나요?"
          subtitle="취득일부터 현재(또는 예정 양도일)까지"
        >
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: '1년 미만', value: 0, sub: '단기보유' },
              { label: '1~2년', value: 1, sub: '비과세 불충족' },
              { label: '2~3년', value: 2, sub: '비과세 가능' },
              { label: '3~5년', value: 3, sub: '장특공제 적용' },
              { label: '5~10년', value: 5, sub: '장특공제 최대' },
              { label: '10년 이상', value: 10, sub: '공제 80%' },
            ].map((opt) => (
              <button
                key={opt.value}
                onClick={() => { setData(d => ({ ...d, holdingYears: opt.value })); goNext() }}
                className={cn(
                  'rounded-xl border-2 p-3 text-left transition-all',
                  data.holdingYears === opt.value
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-100 bg-white hover:border-gray-200',
                )}
              >
                <div className="text-sm font-medium text-gray-900">{opt.label}</div>
                <div className="text-xs text-gray-500">{opt.sub}</div>
              </button>
            ))}
          </div>
          <NavButtons onBack={goPrev} />
        </StepCard>
      )}

      {step === 4 && data.propertyType !== 'officetel_comm' && (
        <StepCard
          title="실제 거주 기간은 얼마나 되나요?"
          subtitle={data.isAdjustmentAreaAtAcquisition ? '조정지역 취득 주택은 2년 이상 거주 필요' : '비조정지역은 거주 조건이 없습니다'}
        >
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: '거주 안함', value: 0 },
              { label: '1년 미만', value: 0.5 },
              { label: '1~2년', value: 1 },
              { label: '2년 이상', value: 2 },
              { label: '3년 이상', value: 3 },
              { label: '5년 이상', value: 5 },
            ].map((opt) => (
              <button
                key={opt.value}
                onClick={() => { setData(d => ({ ...d, residenceYears: opt.value })); goNext() }}
                className={cn(
                  'rounded-xl border-2 p-3 text-left transition-all',
                  data.residenceYears === opt.value
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-100 bg-white hover:border-gray-200',
                )}
              >
                <div className="text-sm font-medium text-gray-900">{opt.label}</div>
              </button>
            ))}
          </div>
          <NavButtons onBack={goPrev} />
        </StepCard>
      )}

      {step === 5 && (
        <StepCard
          title="예상 양도(매도) 가격은 얼마인가요?"
          subtitle="12억원 초과 시 초과분에 대해 과세됩니다"
        >
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: '5억 이하', value: 500_000_000 },
              { label: '5~8억', value: 650_000_000 },
              { label: '8~12억', value: 1_000_000_000 },
              { label: '12억 초과', value: 1_500_000_000 },
              { label: '20억 초과', value: 2_100_000_000 },
              { label: '잘 모름', value: 0 },
            ].map((opt) => (
              <button
                key={opt.value}
                onClick={() => { setData(d => ({ ...d, salePrice: opt.value })); goNext() }}
                className={cn(
                  'rounded-xl border-2 p-3 text-left transition-all',
                  data.salePrice === opt.value
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-100 bg-white hover:border-gray-200',
                )}
              >
                <div className="text-sm font-medium text-gray-900">{opt.label}</div>
                {opt.value > 1_200_000_000 && (
                  <div className="text-xs text-amber-600">일부 과세</div>
                )}
              </button>
            ))}
          </div>
          <NavButtons onBack={goPrev} />
        </StepCard>
      )}

      {/* Result */}
      {step === totalSteps && result && (
        <div className="space-y-4">
          {/* Status Card */}
          <div className={cn(
            'rounded-2xl border-2 p-6',
            result.status === 'exempt' && 'border-green-200 bg-green-50',
            result.status === 'partial_exempt' && 'border-amber-200 bg-amber-50',
            result.status === 'taxable' && 'border-red-100 bg-red-50',
            result.status === 'need_consultation' && 'border-gray-200 bg-gray-50',
          )}>
            <div className="flex items-start gap-3">
              {result.status === 'exempt' && <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-green-500" />}
              {result.status === 'partial_exempt' && <AlertCircle className="mt-0.5 h-6 w-6 shrink-0 text-amber-500" />}
              {result.status === 'taxable' && <XCircle className="mt-0.5 h-6 w-6 shrink-0 text-red-400" />}
              {result.status === 'need_consultation' && <AlertCircle className="mt-0.5 h-6 w-6 shrink-0 text-gray-500" />}
              <div>
                <h2 className="text-lg font-bold text-gray-900">{result.title}</h2>
                <p className="mt-1 text-sm text-gray-600 leading-relaxed">{result.description}</p>
              </div>
            </div>
          </div>

          {/* Conditions */}
          <div className="card">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">조건 확인 결과</h3>
            <div className="space-y-3">
              {result.conditions.map((cond, i) => (
                <div key={i} className="flex items-start gap-3">
                  {cond.satisfied
                    ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-green-500" />
                    : <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />}
                  <div>
                    <p className="text-sm font-medium text-gray-900">{cond.label}</p>
                    <p className="text-xs text-gray-500">{cond.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recommendation */}
          <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
            <p className="text-sm font-medium text-blue-900">권장 사항</p>
            <p className="mt-1 text-sm text-blue-700 leading-relaxed">{result.recommendation}</p>
          </div>

          {/* Status-specific upsell hooks */}
          {result.status === 'exempt' && (
            <div className="rounded-xl border border-purple-100 bg-purple-50 p-4 space-y-3">
              <p className="text-xs font-semibold text-purple-600 uppercase tracking-wide">Pro로 더 활용하기</p>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <Sparkles className="h-4 w-4 text-purple-500 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">AI 절세 시나리오 비교</p>
                    <p className="text-xs text-gray-500 mt-0.5">지금 팔 vs 6개월 후 팔 — 보유 기간에 따라 장기보유특별공제가 달라집니다. 최적 시점을 AI가 계산합니다.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <FileText className="h-4 w-4 text-purple-500 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">비과세 확인 PDF 보고서</p>
                    <p className="text-xs text-gray-500 mt-0.5">공인중개사·매수인에게 제출할 수 있는 세무 확인 자료를 PDF로 생성합니다.</p>
                  </div>
                </div>
              </div>
              <Link href="/pricing" className="inline-flex items-center gap-1 text-sm font-medium text-purple-600 hover:text-purple-700">
                Pro 알아보기 <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}

          {result.status === 'partial_exempt' && (
            <div className="rounded-xl border border-amber-100 bg-amber-50 p-4">
              <div className="flex items-start gap-3">
                <Clock className="h-4 w-4 text-amber-500 mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-gray-900">더 보유하면 세금이 줄어듭니다</p>
                  <p className="text-xs text-gray-500 mt-1">장기보유특별공제는 매년 누적됩니다. 지금 팔 때 vs 1년·2년 후 팔 때 세금 차이를 AI가 비교합니다.</p>
                  <Link href="/pricing" className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 hover:text-amber-800 mt-2">
                    AI 시나리오 비교 (Pro) <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            </div>
          )}

          {result.status === 'taxable' && (
            <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
              <div className="flex items-start gap-3">
                <Sparkles className="h-4 w-4 text-blue-500 mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-gray-900">양도 시기·순서 조정으로 절세 가능</p>
                  <p className="text-xs text-gray-500 mt-1">보유·거주 기간을 늘리거나 매도 순서를 바꾸면 세금이 수천만 원 달라질 수 있습니다. AI가 최적 시나리오를 비교합니다.</p>
                  <Link href="/pricing" className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-800 mt-2">
                    AI 절세 시나리오 비교 (Pro) <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            </div>
          )}

          {result.status === 'need_consultation' && (
            <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
              <div className="flex items-start gap-3">
                <Sparkles className="h-4 w-4 text-blue-500 mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-gray-900">어떤 집을 먼저 팔면 유리할까요?</p>
                  <p className="text-xs text-gray-500 mt-1">다주택자는 매도 순서에 따라 세금이 크게 달라집니다. AI가 보유 주택별 최적 매도 순서를 분석합니다.</p>
                  <Link href="/pricing" className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-800 mt-2">
                    AI 시나리오 비교 (Pro) <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            </div>
          )}

          {/* Disclaimer */}
          <DisclaimerBanner compact />

          {/* Actions */}
          <div className="flex flex-col gap-2 sm:flex-row">
            {result.status === 'exempt' ? (
              <>
                <Link href="/pricing" className="btn-primary flex-1 justify-center py-3">
                  <Sparkles className="h-4 w-4" />
                  Pro 기능 보기
                </Link>
                <button
                  onClick={() => { setStep(0); setData(initialState) }}
                  className="btn-secondary flex-1 justify-center py-3"
                >
                  <RotateCcw className="h-4 w-4" />
                  다시 진단하기
                </button>
              </>
            ) : (
              <>
                <Link href="/calculator" className="btn-primary flex-1 justify-center py-3">
                  <Calculator className="h-4 w-4" />
                  정확한 세액 계산하기
                </Link>
                <button
                  onClick={() => { setStep(0); setData(initialState) }}
                  className="btn-secondary flex-1 justify-center py-3"
                >
                  <RotateCcw className="h-4 w-4" />
                  다시 진단하기
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function StepCard({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle?: string
  children: React.ReactNode
}) {
  return (
    <div className="card">
      <h2 className="text-lg font-bold text-gray-900">{title}</h2>
      {subtitle && <p className="mt-1 text-sm text-gray-500">{subtitle}</p>}
      <div className="mt-5">{children}</div>
    </div>
  )
}

function ChoiceButton({
  selected,
  onClick,
  label,
  sub,
  accent,
}: {
  selected: boolean
  onClick: () => void
  label: string
  sub?: string
  accent?: boolean
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'rounded-xl border-2 p-4 text-center transition-all',
        selected
          ? accent
            ? 'border-red-400 bg-red-50'
            : 'border-blue-500 bg-blue-50'
          : 'border-gray-100 bg-white hover:border-gray-200',
      )}
    >
      <div className="text-sm font-medium text-gray-900">{label}</div>
      {sub && <div className="mt-0.5 text-xs text-gray-500">{sub}</div>}
    </button>
  )
}

function NavButtons({ onBack }: { onBack: () => void }) {
  return (
    <button onClick={onBack} className="btn-secondary mt-3 w-full justify-center">
      이전으로
    </button>
  )
}
