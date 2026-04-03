import type { Metadata } from 'next'
import { CalculatorClient } from './CalculatorClient'

export const metadata: Metadata = {
  title: '양도소득세 계산기',
  description:
    '취득가·매도가·보유기간·주택 수·조정지역을 입력하면 양도소득세를 자동 계산합니다. 장기보유특별공제, 다주택자 중과세 자동 반영.',
  keywords: [
    '양도소득세 계산기',
    '양도세 계산',
    '장기보유특별공제',
    '다주택자 양도세',
    '부동산 세금 계산',
  ],
}

export default function CalculatorPage() {
  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4 sm:px-6">
      <div className="mx-auto max-w-3xl">
        <div className="text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-blue-100 px-4 py-1.5 text-sm font-medium text-blue-700">
            무료 3회 / 월
          </div>
          <h1 className="mt-4 text-3xl font-bold text-gray-900">
            양도소득세 계산기
          </h1>
          <p className="mt-3 text-gray-500">
            장기보유특별공제, 다주택자 중과세, 일시적 2주택 특례 자동 반영
          </p>
        </div>
        <div className="mt-8">
          <CalculatorClient />
        </div>
      </div>
    </div>
  )
}
