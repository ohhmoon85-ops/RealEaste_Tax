import type { Metadata } from 'next'
import { Check, Zap } from 'lucide-react'
import Link from 'next/link'
import { cn } from '@/lib/utils'

export const metadata: Metadata = {
  title: '요금제',
  description: 'PropTax AI 요금제 — 무료부터 Pro, Business까지. 부동산 절세를 위한 최적의 플랜을 선택하세요.',
}

const plans = [
  {
    id: 'free',
    name: 'Free',
    price: 0,
    period: '월',
    description: '기본 세금 계산이 필요한 분',
    color: 'border-gray-200',
    btnClass: 'btn-secondary',
    features: [
      '기본 양도세 계산 월 3회',
      'AI 챗봇 월 3회',
      '비과세 진단기 (무제한)',
      '계산 결과 화면 확인',
    ],
    notIncluded: [
      'AI 절세 시나리오 비교',
      'PDF 보고서 생성',
      '홈택스 데이터 연동',
      'B2B 브랜딩 보고서',
    ],
    cta: '무료로 시작',
    href: '/calculator',
  },
  {
    id: 'pro',
    name: 'Pro',
    price: 19900,
    period: '월',
    description: '적극적으로 절세를 계획하는 개인 투자자',
    color: 'border-blue-500',
    highlighted: true,
    btnClass: 'btn-primary',
    badge: '가장 인기',
    features: [
      '양도세 계산 무제한',
      'AI 절세 시나리오 비교',
      'AI 세무 챗봇 무제한',
      '비과세 진단기 무제한',
      'PDF 보고서 다운로드',
      '홈택스 데이터 연동 (Phase 3)',
      '실시간 정책 알림',
      '이메일 지원',
    ],
    cta: 'Pro 시작하기',
    href: '/calculator',
  },
  {
    id: 'business',
    name: 'Business',
    price: 49000,
    period: '월·계정',
    description: '공인중개사, 세무사, 투자법인',
    color: 'border-gray-200',
    btnClass: 'btn-secondary',
    features: [
      'Pro 전체 기능 포함',
      'B2B 브랜딩 보고서 (로고 커스터마이징)',
      'API 접근 (계산기 API)',
      'CRM 연동',
      '팀 계정 관리',
      '전담 세무사 매칭',
      '우선 지원 (전화·이메일)',
      '분기 세법 업데이트 리포트',
    ],
    cta: '문의하기',
    href: 'mailto:hello@proptax.ai',
  },
]

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-gray-50 py-16 px-4 sm:px-6">
      <div className="mx-auto max-w-5xl">
        {/* Header */}
        <div className="text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-blue-100 px-4 py-1.5 text-sm font-medium text-blue-700">
            <Zap className="h-3.5 w-3.5" />
            요금제
          </div>
          <h1 className="mt-4 text-3xl font-bold text-gray-900 sm:text-4xl">
            부동산 절세, 이제 합리적으로
          </h1>
          <p className="mt-3 text-gray-500">
            세무사 상담 한 번 비용으로 1년 동안 무제한 사용하세요
          </p>
        </div>

        {/* Plans */}
        <div className="mt-8 grid gap-4 sm:mt-12 sm:grid-cols-3 sm:gap-6">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={cn(
                'relative rounded-2xl border-2 bg-white p-5 sm:p-6',
                plan.highlighted ? 'border-blue-500 shadow-lg shadow-blue-100' : 'border-gray-200',
              )}
            >
              {plan.badge && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="rounded-full bg-blue-600 px-3 py-1 text-xs font-semibold text-white">
                    {plan.badge}
                  </span>
                </div>
              )}

              <div>
                <h2 className="text-lg font-bold text-gray-900">{plan.name}</h2>
                <p className="mt-1 text-xs text-gray-500">{plan.description}</p>
              </div>

              <div className="mt-4">
                {plan.price === 0 ? (
                  <div className="text-3xl font-bold text-gray-900">무료</div>
                ) : (
                  <div className="flex items-end gap-1">
                    <span className="text-3xl font-bold text-gray-900">
                      ₩{plan.price.toLocaleString()}
                    </span>
                    <span className="mb-1 text-sm text-gray-500">/ {plan.period}</span>
                  </div>
                )}
              </div>

              <Link
                href={plan.href}
                className={cn('mt-5 block text-center', plan.btnClass)}
              >
                {plan.cta}
              </Link>

              <div className="mt-6 space-y-2.5">
                {plan.features.map((f) => (
                  <div key={f} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-green-500" />
                    <span className="text-sm text-gray-700">{f}</span>
                  </div>
                ))}
                {plan.notIncluded?.map((f) => (
                  <div key={f} className="flex items-start gap-2 opacity-40">
                    <div className="mt-0.5 h-4 w-4 shrink-0 text-gray-300">—</div>
                    <span className="text-sm text-gray-500">{f}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* FAQ */}
        <div className="mt-16">
          <h2 className="text-xl font-bold text-gray-900 text-center">자주 묻는 질문</h2>
          <div className="mt-8 space-y-4">
            {[
              {
                q: '이 서비스는 공식 세무 조언인가요?',
                a: 'PropTax AI는 세무 소프트웨어로서 참고용 정보를 제공합니다. 세무사법에 의한 세무대리 서비스가 아니며, 모든 계산 결과는 추정치입니다. 정확한 세무 신고는 공인 세무사와 상담하시기 바랍니다.',
              },
              {
                q: '세법 개정 시 얼마나 빨리 반영되나요?',
                a: '세율·조정지역 변경 등 긴급 사항은 24시간 이내, 예규·판례는 7일 이내 반영됩니다. 부동산 세무 전문 세무사 3인이 매월 계산 로직을 검토합니다.',
              },
              {
                q: '다주택자 중과세는 현재 적용되나요?',
                a: '2025년 5월 9일까지 다주택자 중과세가 한시적으로 유예됩니다. 이 기간 동안 일반 세율이 적용됩니다. 최신 정책 변경은 자동으로 반영됩니다.',
              },
              {
                q: '환불 정책은 어떻게 되나요?',
                a: '결제 후 7일 이내 전액 환불 가능합니다. 이후에는 남은 기간에 대한 일할 환불이 가능합니다.',
              },
            ].map((item) => (
              <div key={item.q} className="card">
                <h3 className="text-sm font-semibold text-gray-900">{item.q}</h3>
                <p className="mt-2 text-sm text-gray-500 leading-relaxed">{item.a}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Disclaimer */}
        <div className="mt-8 rounded-xl border border-amber-100 bg-amber-50 p-4 text-xs text-amber-700">
          <strong>법적 고지:</strong> PropTax AI는 세무 소프트웨어로서 정보 제공을 목적으로 합니다.
          세무사법 제20조에 의한 세무대리 서비스(세무신고서 작성·세무 상담)가 아닙니다.
          계산 결과는 입력 정보를 기반으로 한 추정치이며, 실제 납부세액과 다를 수 있습니다.
          공식 세무 신고 전 반드시 공인 세무사의 확인을 받으시기 바랍니다.
        </div>
      </div>
    </div>
  )
}
