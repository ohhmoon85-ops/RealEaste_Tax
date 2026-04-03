import type { Metadata } from 'next'
import { DiagnosisClient } from './DiagnosisClient'

export const metadata: Metadata = {
  title: '1세대 1주택 비과세 진단기',
  description:
    '5가지 핵심 질문으로 1세대 1주택 비과세 요건 충족 여부를 즉시 판단합니다. 보유기간, 거주기간, 조정대상지역 등 모든 조건을 체크하세요.',
  keywords: ['1세대1주택 비과세 조건', '비과세 요건', '양도세 비과세', '주택 비과세'],
}

export default function DiagnosisPage() {
  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4 sm:px-6">
      <div className="mx-auto max-w-2xl">
        {/* Header */}
        <div className="text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-green-100 px-4 py-1.5 text-sm font-medium text-green-700">
            무료 진단
          </div>
          <h1 className="mt-4 text-3xl font-bold text-gray-900">
            1세대 1주택 비과세 진단기
          </h1>
          <p className="mt-3 text-gray-500">
            팔아도 될까요? 5가지 조건을 확인하고 비과세 여부를 즉시 파악하세요.
          </p>
        </div>

        <div className="mt-8">
          <DiagnosisClient />
        </div>
      </div>
    </div>
  )
}
