import { AlertTriangle, Phone } from 'lucide-react'
import Link from 'next/link'

interface Props {
  compact?: boolean
}

export function DisclaimerBanner({ compact = false }: Props) {
  if (compact) {
    return (
      <div className="disclaimer-box flex items-start gap-2">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
        <p className="text-xs leading-relaxed">
          <strong>참고용 추정치입니다.</strong> 이 결과는 세무 조언이 아니며 실제
          세액과 다를 수 있습니다. 공식 세무 신고 전 반드시 세무사 확인을 받으세요.
        </p>
      </div>
    )
  }

  return (
    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-100">
          <AlertTriangle className="h-5 w-5 text-amber-600" />
        </div>
        <div className="flex-1">
          <h3 className="text-sm font-semibold text-amber-900">
            참고용 추정치 안내
          </h3>
          <p className="mt-1 text-sm text-amber-800 leading-relaxed">
            이 계산 결과는 입력하신 정보를 기반으로 한{' '}
            <strong>참고용 추정치</strong>이며, 세무사법에 의한 공식 세무 조언이
            아닙니다. 실제 세액은 개인 상황에 따라 달라질 수 있으므로 공식 세무
            신고 전 반드시 세무사 확인을 받으시기 바랍니다.
          </p>
          <Link
            href="/pricing"
            className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-amber-100 px-3 py-1.5 text-xs font-medium text-amber-800 transition-colors hover:bg-amber-200"
          >
            <Phone className="h-3.5 w-3.5" />
            제휴 세무사 연결하기
          </Link>
        </div>
      </div>
    </div>
  )
}
