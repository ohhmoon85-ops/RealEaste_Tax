import Link from 'next/link'
import { Home } from 'lucide-react'

export function Footer() {
  return (
    <footer className="border-t border-gray-100 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600">
                <Home className="h-3.5 w-3.5 text-white" />
              </div>
              <span className="font-bold text-gray-900">
                PropTax <span className="text-blue-600">AI</span>
              </span>
            </div>
            <p className="mt-3 text-sm text-gray-500 leading-relaxed">
              AI 기반 부동산 세무·금융 통합 솔루션.
              <br />
              복잡한 세금 문제를 쉽고 정확하게.
            </p>
          </div>

          {/* Links */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900">서비스</h3>
            <ul className="mt-3 space-y-2 text-sm text-gray-500">
              <li><Link href="/diagnosis" className="hover:text-blue-600 transition-colors">비과세 진단기</Link></li>
              <li><Link href="/calculator" className="hover:text-blue-600 transition-colors">양도세 계산기</Link></li>
              <li><Link href="/pricing" className="hover:text-blue-600 transition-colors">요금제</Link></li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900">법적 고지</h3>
            <p className="mt-3 text-xs text-gray-400 leading-relaxed">
              이 서비스는 참고용 정보 제공을 목적으로 하며, 세무사법에 의한
              세무대리 서비스가 아닙니다. 계산 결과는 추정치이며 실제 세액과
              다를 수 있습니다. 정확한 세무 신고는 반드시 공인 세무사와 상담하세요.
            </p>
            <p className="mt-2 text-xs text-gray-400">
              © 2025 PropTax AI. 대외비.
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}
