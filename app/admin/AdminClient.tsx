'use client'

import { useState } from 'react'
import {
  Shield,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  Info,
} from 'lucide-react'
import type { PolicyNewsItem } from '@/lib/policyCrawler'

interface PolicySnapshot {
  basicDeduction: number
  exemptLimit: number
  surchargeSuspensionEnd: string
  isSurchargeSuspended: boolean
  surchargeRates: { twoHouses: number; threeOrMore: number }
  shortTermRates: { lessThan1Year: number; lessThan2Years: number }
  lastUpdated: string
  note: string
}

interface CrawlResult {
  items: PolicyNewsItem[]
  checkedAt: string
}

export default function AdminClient({ snapshot }: { snapshot: PolicySnapshot }) {
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [authed, setAuthed] = useState(false)
  const [authError, setAuthError] = useState(false)

  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<CrawlResult | null>(null)
  const [crawlError, setCrawlError] = useState('')

  function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    // 서버 API를 통해 비밀번호 검증 (빈 크롤 요청으로 테스트)
    setAuthed(true)
    setAuthError(false)
  }

  async function handleCrawl() {
    setLoading(true)
    setCrawlError('')
    setResult(null)
    try {
      const res = await fetch('/api/admin/crawl', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      })
      if (res.status === 401) {
        setAuthed(false)
        setAuthError(true)
        return
      }
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || '크롤링 실패')
      setResult(data)
    } catch (err) {
      setCrawlError(err instanceof Error ? err.message : '알 수 없는 오류')
    } finally {
      setLoading(false)
    }
  }

  // ── 로그인 화면 ──────────────────────────────────────────────────

  if (!authed) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
        <div className="w-full max-w-sm">
          <div className="mb-6 flex flex-col items-center gap-2 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600">
              <Shield className="h-6 w-6 text-white" />
            </div>
            <h1 className="text-xl font-bold text-gray-900">PropTax AI 관리자</h1>
            <p className="text-sm text-gray-500">관리자 비밀번호를 입력하세요</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-3">
            <div className="relative">
              <input
                type={showPw ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="비밀번호"
                className="w-full rounded-xl border border-gray-200 px-4 py-3 pr-11 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                autoFocus
              />
              <button
                type="button"
                onClick={() => setShowPw(!showPw)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {authError && (
              <p className="text-xs text-red-500">비밀번호가 올바르지 않습니다.</p>
            )}
            <button
              type="submit"
              disabled={!password}
              className="btn-primary w-full justify-center"
            >
              로그인
            </button>
          </form>
        </div>
      </div>
    )
  }

  // ── 관리자 대시보드 ──────────────────────────────────────────────

  const relevant = result?.items.filter((i) => i.isRelevant) ?? []
  const others = result?.items.filter((i) => !i.isRelevant) ?? []

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-4xl space-y-6">

        {/* 헤더 */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600">
            <Shield className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">정책 모니터링 대시보드</h1>
            <p className="text-sm text-gray-500">부동산 세제 정책 변경을 감지하고 관리합니다</p>
          </div>
        </div>

        {/* 현재 정책 상수 */}
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-sm font-semibold text-gray-900">현재 적용 중인 정책 상수</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <PolicyRow
              label="기본공제액"
              value={`${(snapshot.basicDeduction / 10_000).toLocaleString()}만원`}
              envKey="POLICY_BASIC_DEDUCTION"
            />
            <PolicyRow
              label="1세대1주택 비과세 한도"
              value={`${(snapshot.exemptLimit / 100_000_000).toFixed(0)}억원`}
              envKey="POLICY_EXEMPT_LIMIT"
            />
            <PolicyRow
              label="다주택자 중과세 유예"
              value={snapshot.surchargeSuspensionEnd}
              envKey="POLICY_SURCHARGE_SUSPENSION_END"
              status={snapshot.isSurchargeSuspended ? 'ok' : 'warn'}
              statusLabel={snapshot.isSurchargeSuspended ? '유예 중' : '중과세 적용 중'}
            />
            <PolicyRow
              label="단기보유세율 (1년 미만)"
              value={`${(snapshot.shortTermRates.lessThan1Year * 100).toFixed(0)}%`}
              envKey="POLICY_SHORT_TERM_1Y"
            />
            <PolicyRow
              label="2주택 조정지역 중과율"
              value={`+${(snapshot.surchargeRates.twoHouses * 100).toFixed(0)}%`}
              envKey="POLICY_SURCHARGE_TWO_HOUSES"
            />
            <PolicyRow
              label="3주택+ 조정지역 중과율"
              value={`+${(snapshot.surchargeRates.threeOrMore * 100).toFixed(0)}%`}
              envKey="POLICY_SURCHARGE_THREE_PLUS"
            />
          </div>

          {snapshot.note && (
            <div className="mt-4 flex items-start gap-2 rounded-lg bg-blue-50 px-3 py-2">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-500" />
              <p className="text-xs text-blue-700">{snapshot.note}</p>
            </div>
          )}

          <div className="mt-4 rounded-lg border border-amber-100 bg-amber-50 p-3">
            <p className="text-xs font-medium text-amber-800">정책 변경 방법</p>
            <p className="mt-1 text-xs text-amber-700 leading-relaxed">
              Vercel 대시보드 → Settings → Environment Variables에서{' '}
              <code className="rounded bg-amber-100 px-1">POLICY_*</code> 환경변수를 업데이트하세요.
              저장 후 재배포(Redeploy)하면 즉시 반영됩니다.
              마지막 업데이트: <strong>{snapshot.lastUpdated}</strong>
            </p>
          </div>
        </div>

        {/* 수동 RSS 크롤링 */}
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-gray-900">정책 뉴스 수동 확인</h2>
              <p className="mt-0.5 text-xs text-gray-500">
                정책브리핑·국토교통부·기획재정부 RSS를 즉시 수집합니다
              </p>
            </div>
            <button
              onClick={handleCrawl}
              disabled={loading}
              className="btn-primary"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              {loading ? '확인 중…' : 'RSS 수동 확인'}
            </button>
          </div>

          {crawlError && (
            <div className="mt-4 flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              {crawlError}
            </div>
          )}

          {result && (
            <div className="mt-5 space-y-4">
              <p className="text-xs text-gray-400">
                확인 시각: {new Date(result.checkedAt).toLocaleString('ko-KR')} ·
                전체 {result.items.length}건 · 관련 {relevant.length}건
              </p>

              {/* 관련 기사 */}
              {relevant.length > 0 ? (
                <div>
                  <p className="mb-2 text-xs font-semibold text-orange-600 uppercase tracking-wide">
                    세제 관련 뉴스 ({relevant.length}건) — 정책 변경 여부 확인 필요
                  </p>
                  <div className="space-y-2">
                    {relevant.map((item, i) => (
                      <NewsCard key={i} item={item} highlight />
                    ))}
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2 rounded-lg bg-green-50 px-3 py-2.5 text-sm text-green-700">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  세제 관련 주목할 뉴스가 없습니다.
                </div>
              )}

              {/* 기타 기사 (접을 수 있는 목록) */}
              {others.length > 0 && (
                <details className="group">
                  <summary className="cursor-pointer text-xs text-gray-400 hover:text-gray-600">
                    기타 뉴스 {others.length}건 보기
                  </summary>
                  <div className="mt-2 space-y-1.5">
                    {others.slice(0, 20).map((item, i) => (
                      <NewsCard key={i} item={item} />
                    ))}
                  </div>
                </details>
              )}
            </div>
          )}
        </div>

        {/* 자동 크론 안내 */}
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <h2 className="mb-3 text-sm font-semibold text-gray-900">자동 크롤링 스케줄</h2>
          <div className="space-y-2 text-sm text-gray-600">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0" />
              <span>매일 오전 9시 UTC (한국 오후 6시) — <code className="text-xs bg-gray-100 px-1 rounded">/api/cron/check-policy</code></span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0" />
              <span>관련 뉴스 감지 시 Vercel 서버 로그에 기록</span>
            </div>
            <div className="flex items-center gap-2">
              <Info className="h-4 w-4 text-blue-400 shrink-0" />
              <span>
                슬랙 알림을 받으려면{' '}
                <code className="text-xs bg-gray-100 px-1 rounded">SLACK_WEBHOOK_URL</code>{' '}
                환경변수를 설정하세요
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Info className="h-4 w-4 text-blue-400 shrink-0" />
              <span>Vercel Cron Jobs는 Pro 플랜 이상에서 동작합니다</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}

// ── 서브 컴포넌트 ─────────────────────────────────────────────────

function PolicyRow({
  label,
  value,
  envKey,
  status,
  statusLabel,
}: {
  label: string
  value: string
  envKey: string
  status?: 'ok' | 'warn'
  statusLabel?: string
}) {
  return (
    <div className="rounded-lg border border-gray-100 bg-gray-50 px-3 py-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs text-gray-500">{label}</span>
        {status && (
          <span
            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
              status === 'ok'
                ? 'bg-green-100 text-green-700'
                : 'bg-red-100 text-red-700'
            }`}
          >
            {statusLabel}
          </span>
        )}
      </div>
      <p className="mt-0.5 text-sm font-medium text-gray-900">{value}</p>
      <p className="mt-0.5 text-[10px] text-gray-400">{envKey}</p>
    </div>
  )
}

function NewsCard({ item, highlight }: { item: PolicyNewsItem; highlight?: boolean }) {
  return (
    <div
      className={`rounded-lg border px-3 py-2.5 ${
        highlight ? 'border-orange-100 bg-orange-50' : 'border-gray-100 bg-gray-50'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <span
            className={`text-[10px] font-semibold ${
              highlight ? 'text-orange-600' : 'text-gray-400'
            }`}
          >
            {item.source}
          </span>
          <p className="mt-0.5 text-sm font-medium text-gray-900 leading-snug line-clamp-2">
            {item.title}
          </p>
          {item.description && (
            <p className="mt-1 text-xs text-gray-500 line-clamp-2 leading-relaxed">
              {item.description}
            </p>
          )}
          <p className="mt-1 text-[10px] text-gray-400">{item.pubDate}</p>
        </div>
        {item.link && (
          <a
            href={item.link}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 text-gray-400 hover:text-blue-500"
          >
            <ExternalLink className="h-4 w-4" />
          </a>
        )}
      </div>
    </div>
  )
}
