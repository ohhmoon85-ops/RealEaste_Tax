import Link from 'next/link'
import { Calculator, Stethoscope, Brain, Shield, ArrowRight, CheckCircle2, TrendingDown, Zap, Play } from 'lucide-react'

export default function HomePage() {
  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-blue-600 to-blue-700 px-4 py-16 text-white sm:px-6 sm:py-28 lg:py-36">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23ffffff\' fill-opacity=\'0.05\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')]" />
        <div className="relative mx-auto max-w-4xl text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-sm font-medium backdrop-blur-sm">
            <Zap className="h-3.5 w-3.5" />
            AI 기반 부동산 세무 솔루션
          </div>
          <h1 className="text-3xl font-bold leading-tight sm:text-5xl lg:text-6xl">
            부동산 세금,
            <br />
            <span className="text-blue-200">AI가 쉽게</span> 계산해드립니다
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base text-blue-100 leading-relaxed sm:mt-6 sm:text-xl">
            양도소득세 계산, 1세대 1주택 비과세 진단, AI 절세 시나리오 비교.
            <br className="hidden sm:block" />
            복잡한 부동산 세금을 5분 안에 파악하세요.
          </p>
          <div className="mt-8 flex flex-col items-stretch gap-3 sm:mt-10 sm:flex-row sm:items-center sm:justify-center">
            <Link href="/diagnosis" className="btn-primary bg-white text-blue-700 hover:bg-blue-50 justify-center px-6 py-3.5 text-base shadow-lg sm:px-8 sm:py-4">
              <Stethoscope className="h-5 w-5" />
              비과세 진단 받기
            </Link>
            <Link href="/calculator" className="btn-secondary border-white/30 bg-white/10 text-white hover:bg-white/20 justify-center px-6 py-3.5 text-base sm:px-8 sm:py-4">
              <Calculator className="h-5 w-5" />
              세금 계산하기
            </Link>
          </div>
          <p className="mt-4 text-xs text-blue-200">
            무료 이용 가능 · 회원가입 불필요
          </p>
        </div>
      </section>

      {/* Stats */}
      <section className="border-b border-gray-100 bg-white py-10 sm:py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-6">
            {[
              { value: '1,500만', label: '주택 보유자', sub: '잠재 대상' },
              { value: '80만', label: '연간 거래 건수', sub: '2024년 기준' },
              { value: '120만+', label: '월 검색량', sub: '양도세 키워드' },
              { value: '5분', label: '계산 소요 시간', sub: '평균 기준' },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="text-xl font-bold text-blue-600 sm:text-3xl">{stat.value}</p>
                <p className="mt-1 text-xs font-medium text-gray-900 sm:text-sm">{stat.label}</p>
                <p className="text-xs text-gray-500">{stat.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-14 px-4 sm:py-20 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <div className="text-center">
            <h2 className="section-title">핵심 기능</h2>
            <p className="mt-3 text-sm text-gray-500 sm:text-base">세무사도 복잡하다는 부동산 세금, AI로 간단히 해결하세요</p>
          </div>

          <div className="mt-8 grid gap-4 sm:mt-12 sm:grid-cols-3 sm:gap-6">
            <FeatureCard
              icon={<Stethoscope className="h-6 w-6 text-green-600" />}
              iconBg="bg-green-50"
              title="비과세 5단계 진단"
              description="팔아도 되는지 먼저 확인하세요. 1세대 1주택 비과세 조건을 5가지 체크리스트로 즉시 판단합니다."
              badge="무료"
              badgeColor="bg-green-100 text-green-700"
              href="/diagnosis"
              cta="진단 시작"
            />
            <FeatureCard
              icon={<Calculator className="h-6 w-6 text-blue-600" />}
              iconBg="bg-blue-50"
              title="정밀 양도세 계산기"
              description="취득가·매도가·보유/거주기간·주택 수·조정지역 입력 → 장기보유특별공제, 중과세 자동 반영."
              badge="무료 3회"
              badgeColor="bg-blue-100 text-blue-700"
              href="/calculator"
              cta="계산 시작"
            />
            <FeatureCard
              icon={<Brain className="h-6 w-6 text-purple-600" />}
              iconBg="bg-purple-50"
              title="AI 절세 시나리오"
              description="'지금 팔 vs 1년 후', 'A 주택 먼저 vs B 주택 먼저' — 세후 실수령액을 AI가 비교해드립니다."
              badge="Pro"
              badgeColor="bg-purple-100 text-purple-700"
              href="/pricing"
              cta="Pro 알아보기"
            />
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-gray-50 py-14 px-4 sm:py-20 sm:px-6">
        <div className="mx-auto max-w-4xl">
          <h2 className="section-title text-center">이용 방법</h2>
          <div className="mt-10 grid gap-6 sm:mt-12 sm:grid-cols-3 sm:gap-8">
            {[
              {
                step: '01',
                title: '정보 입력',
                desc: '취득일, 매도가, 주택 수 등 기본 정보를 입력합니다',
                icon: <Calculator className="h-6 w-6" />,
              },
              {
                step: '02',
                title: 'AI 계산',
                desc: '세법 엔진이 장기보유공제, 중과세 등을 자동으로 계산합니다',
                icon: <Brain className="h-6 w-6" />,
              },
              {
                step: '03',
                title: '결과 확인',
                desc: '예상 세액, 실수령액, 절세 방안을 즉시 확인합니다',
                icon: <TrendingDown className="h-6 w-6" />,
              },
            ].map((item, idx) => (
              <div key={item.step} className="flex items-start gap-4 sm:flex-col sm:items-center sm:text-center">
                {/* Mobile: 가로 배치 / Desktop: 세로 배치 */}
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-white sm:h-14 sm:w-14">
                  {item.icon}
                </div>
                <div>
                  <div className="text-xs font-bold text-blue-400">STEP {item.step}</div>
                  <h3 className="mt-1 text-base font-semibold text-gray-900">{item.title}</h3>
                  <p className="mt-1 text-sm text-gray-500 leading-relaxed sm:mt-2">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Comparison */}
      <section className="py-14 px-4 sm:py-20 sm:px-6">
        <div className="mx-auto max-w-5xl">
          <div className="text-center">
            <h2 className="section-title">왜 PropTax AI인가요?</h2>
            <p className="mt-3 text-sm text-gray-500 sm:text-base">다른 서비스와 비교해보세요</p>
          </div>

          {/* Mobile: 카드형 리스트 */}
          <div className="mt-8 sm:hidden space-y-3">
            {[
              { feature: '비과세 5단계 진단', proptax: true, other: false, hometax: 'partial' },
              { feature: '양도세 계산', proptax: true, other: 'partial', hometax: true },
              { feature: 'AI 절세 시나리오 비교', proptax: true, other: false, hometax: false },
              { feature: '다주택 중과 유예 반영', proptax: true, other: false, hometax: true },
              { feature: '실시간 정책 알림', proptax: true, other: false, hometax: false },
              { feature: '세무사 매칭', proptax: true, other: true, hometax: false },
            ].map((row) => (
              <div key={row.feature} className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
                <p className="text-sm font-medium text-gray-900 mb-3">{row.feature}</p>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div>
                    <p className="text-xs text-blue-600 font-medium mb-1">PropTax AI</p>
                    {renderCheck(row.proptax)}
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 mb-1">유사 서비스</p>
                    {renderCheck(row.other)}
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 mb-1">홈택스</p>
                    {renderCheck(row.hometax)}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop: 테이블 */}
          <div className="mt-10 hidden overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm sm:block">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  <th className="p-4 text-left text-gray-500 font-medium">기능</th>
                  <th className="p-4 text-center font-bold text-blue-600">PropTax AI</th>
                  <th className="p-4 text-center text-gray-400 font-medium">삼XX</th>
                  <th className="p-4 text-center text-gray-400 font-medium">홈택스</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {[
                  ['비과세 5단계 진단', true, false, 'partial'],
                  ['양도세 계산 (엣지케이스 포함)', true, 'partial', true],
                  ['AI 절세 시나리오 비교', true, false, false],
                  ['다주택 중과 유예 반영', true, false, true],
                  ['실시간 정책 알림', true, false, false],
                  ['세무사 매칭', true, true, false],
                ].map(([feature, proptax, samsam, hometax]) => (
                  <tr key={String(feature)} className="hover:bg-gray-50 transition-colors">
                    <td className="p-4 text-gray-700">{String(feature)}</td>
                    <td className="p-4 text-center">{renderCheck(proptax)}</td>
                    <td className="p-4 text-center">{renderCheck(samsam)}</td>
                    <td className="p-4 text-center">{renderCheck(hometax)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Legal & Trust */}
      <section className="bg-blue-50 py-14 px-4 sm:py-16 sm:px-6">
        <div className="mx-auto max-w-4xl text-center">
          <Shield className="mx-auto h-10 w-10 text-blue-600" />
          <h2 className="mt-4 text-xl font-bold text-gray-900">신뢰할 수 있는 서비스</h2>
          <div className="mt-6 grid gap-3 sm:grid-cols-3 sm:gap-4 text-left">
            {[
              { title: '세무사 자문단', desc: '부동산 세무 전문 세무사 3인이 매월 계산 로직을 검토합니다' },
              { title: '법적 안전 설계', desc: '세무사법 준수. 세무 소프트웨어로서 정보 제공 서비스를 제공합니다' },
              { title: '실시간 업데이트', desc: '세법 개정 즉시 반영. 조정지역 변경도 24시간 내 업데이트합니다' },
            ].map((item) => (
              <div key={item.title} className="card">
                <CheckCircle2 className="h-5 w-5 text-green-500" />
                <h3 className="mt-2 text-sm font-semibold text-gray-900">{item.title}</h3>
                <p className="mt-1 text-xs text-gray-500 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-blue-600 py-14 px-4 text-center sm:py-16 sm:px-6">
        <h2 className="text-2xl font-bold text-white sm:text-3xl">
          지금 무료로 시작하세요
        </h2>
        <p className="mt-3 text-sm text-blue-100 sm:text-base">회원가입 없이 즉시 이용 가능합니다</p>
        <div className="mt-7 flex flex-col items-stretch gap-3 sm:mt-8 sm:flex-row sm:items-center sm:justify-center">
          <Link href="/diagnosis" className="btn-primary bg-white text-blue-700 hover:bg-blue-50 justify-center px-6 py-3.5 text-base sm:px-8 sm:py-4">
            비과세 진단 받기
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link href="/calculator" className="btn-secondary border-white/30 bg-white/10 text-white hover:bg-white/20 justify-center px-6 py-3.5 text-base sm:px-8 sm:py-4">
            양도세 계산하기
          </Link>
        </div>
      </section>
    </div>
  )
}

function FeatureCard({
  icon,
  iconBg,
  title,
  description,
  badge,
  badgeColor,
  href,
  cta,
}: {
  icon: React.ReactNode
  iconBg: string
  title: string
  description: string
  badge: string
  badgeColor: string
  href: string
  cta: string
}) {
  return (
    <div className="card flex flex-col hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div className={`flex h-11 w-11 items-center justify-center rounded-xl sm:h-12 sm:w-12 ${iconBg}`}>
          {icon}
        </div>
        <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${badgeColor}`}>
          {badge}
        </span>
      </div>
      <h3 className="mt-3 text-base font-semibold text-gray-900 sm:mt-4">{title}</h3>
      <p className="mt-2 flex-1 text-sm text-gray-500 leading-relaxed">{description}</p>
      <Link
        href={href}
        className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700 sm:mt-5"
      >
        {cta}
        <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  )
}

function renderCheck(value: boolean | string) {
  if (value === true) return <span className="text-lg text-green-500 font-bold">✓</span>
  if (value === false) return <span className="text-lg text-gray-300">✗</span>
  return <span className="rounded-full bg-amber-100 px-1.5 py-0.5 text-xs font-medium text-amber-600">일부</span>
}
