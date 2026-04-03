import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, CheckCircle2, Calculator, Stethoscope, Brain, Play } from 'lucide-react'
import { DemoCalculator } from './DemoCalculator'

export const metadata: Metadata = {
  title: '데모 — PropTax AI 미리보기',
  description: '실제 사례로 PropTax AI의 양도소득세 계산기와 비과세 진단기를 직접 체험해보세요.',
}

const DEMO_CASES = [
  {
    id: 'case1',
    title: '1주택자 — 비과세 대상',
    badge: '비과세',
    badgeColor: 'bg-green-100 text-green-700',
    desc: '서울 아파트 3년 보유, 2년 거주, 10억 매도',
    input: {
      propertyType: 'house' as const,
      acquisitionPrice: 700_000_000,
      salePrice: 1_000_000_000,
      necessaryExpenses: 8_000_000,
      acquisitionDate: '2021-03-15',
      saleDate: '2024-05-20',
      residencePeriodMonths: 30,
      houseCount: 1,
      isAdjustmentArea: true,
      isAdjustmentAreaAtAcquisition: true,
      isTemporaryTwoHouse: false,
      isInheritedHouse: false,
    },
  },
  {
    id: 'case2',
    title: '1주택자 — 12억 초과 일부 과세',
    badge: '일부 과세',
    badgeColor: 'bg-amber-100 text-amber-700',
    desc: '강남 아파트 5년 보유, 20억 매도',
    input: {
      propertyType: 'house' as const,
      acquisitionPrice: 1_200_000_000,
      salePrice: 2_000_000_000,
      necessaryExpenses: 15_000_000,
      acquisitionDate: '2019-06-01',
      saleDate: '2024-08-01',
      residencePeriodMonths: 60,
      houseCount: 1,
      isAdjustmentArea: true,
      isAdjustmentAreaAtAcquisition: true,
      isTemporaryTwoHouse: false,
      isInheritedHouse: false,
    },
  },
  {
    id: 'case3',
    title: '업무용 오피스텔 — 일반과세',
    badge: '비주택',
    badgeColor: 'bg-gray-100 text-gray-600',
    desc: '업무용 오피스텔 6년 보유 후 양도',
    input: {
      propertyType: 'officetel_comm' as const,
      acquisitionPrice: 300_000_000,
      salePrice: 450_000_000,
      necessaryExpenses: 5_000_000,
      acquisitionDate: '2018-04-01',
      saleDate: '2024-06-01',
      residencePeriodMonths: 0,
      houseCount: 1,
      isAdjustmentArea: false,
      isAdjustmentAreaAtAcquisition: false,
      isTemporaryTwoHouse: false,
      isInheritedHouse: false,
    },
  },
]

export default function DemoPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero */}
      <section className="bg-gradient-to-b from-blue-600 to-blue-700 px-4 py-14 text-white sm:px-6">
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-sm font-medium">
            <Play className="h-3.5 w-3.5 fill-current" />
            라이브 데모
          </div>
          <h1 className="mt-4 text-3xl font-bold sm:text-4xl">
            직접 체험해보세요
          </h1>
          <p className="mt-3 text-blue-100 leading-relaxed">
            실제 사례 3가지를 골라 세금 계산 결과를 즉시 확인하거나,
            <br className="hidden sm:block" />
            직접 숫자를 입력해 나만의 케이스를 계산해보세요.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
        {/* Feature highlights */}
        <div className="mb-8 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4 sm:mb-10">
          {[
            { icon: <Stethoscope className="h-5 w-5 text-green-600" />, bg: 'bg-green-50', title: '비과세 진단', desc: '5단계 질문으로 즉시 판단' },
            { icon: <Calculator className="h-5 w-5 text-blue-600" />, bg: 'bg-blue-50', title: '정밀 세액 계산', desc: '장특공제·중과세 자동 반영' },
            { icon: <Brain className="h-5 w-5 text-purple-600" />, bg: 'bg-purple-50', title: 'AI 절세 시나리오', desc: '최적 매도 시기 비교 (Pro)' },
          ].map((f) => (
            <div key={f.title} className="flex items-center gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:flex-col sm:items-start">
              <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${f.bg}`}>{f.icon}</div>
              <div>
                <p className="text-sm font-semibold text-gray-900">{f.title}</p>
                <p className="text-xs text-gray-500">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Demo cases */}
        <h2 className="mb-3 text-base font-bold text-gray-900 sm:mb-4 sm:text-lg">
          📋 실제 사례 선택
        </h2>
        <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {DEMO_CASES.map((c) => (
            <DemoCaseCard key={c.id} {...c} />
          ))}
        </div>

        {/* Interactive calculator */}
        <h2 className="mb-3 text-base font-bold text-gray-900 sm:mb-4 sm:text-lg">
          🧮 직접 계산해보기
        </h2>
        <DemoCalculator cases={DEMO_CASES} />

        {/* CTA */}
        <div className="mt-8 rounded-2xl bg-blue-600 p-6 text-center text-white sm:mt-10 sm:p-8">
          <h3 className="text-lg font-bold sm:text-xl">마음에 드셨나요?</h3>
          <p className="mt-2 text-sm text-blue-100">
            회원가입 없이 무료로 월 3회 이용 가능합니다
          </p>
          <div className="mt-5 flex flex-col items-stretch gap-3 sm:mt-6 sm:flex-row sm:items-center sm:justify-center">
            <Link href="/diagnosis" className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-blue-700 shadow hover:bg-blue-50 transition-colors">
              <Stethoscope className="h-4 w-4" />
              비과세 진단 받기
            </Link>
            <Link href="/calculator" className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white hover:bg-white/20 transition-colors">
              <Calculator className="h-4 w-4" />
              세금 계산기 이용
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

function DemoCaseCard({ title, badge, badgeColor, desc }: (typeof DEMO_CASES)[0]) {
  return (
    <div className="flex flex-col gap-2 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${badgeColor}`}>
          {badge}
        </span>
        <CheckCircle2 className="h-4 w-4 text-gray-200" />
      </div>
      <p className="text-sm font-semibold text-gray-900 leading-snug">{title}</p>
      <p className="text-xs text-gray-500">{desc}</p>
    </div>
  )
}
