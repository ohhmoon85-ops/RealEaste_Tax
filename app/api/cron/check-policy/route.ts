import { NextRequest, NextResponse } from 'next/server'
import { fetchPolicyNews, filterRelevant } from '@/lib/policyCrawler'

/**
 * 일일 자동 정책 모니터링 크론 엔드포인트
 *
 * Vercel Cron Jobs가 매일 오전 9시(UTC, 한국 오후 6시)에 호출합니다.
 * vercel.json의 crons 설정과 함께 동작합니다.
 *
 * 보안: Vercel이 자동으로 Authorization: Bearer <CRON_SECRET> 헤더를 전송합니다.
 */
export async function GET(req: NextRequest) {
  // Vercel Cron 인증 확인
  const authHeader = req.headers.get('authorization')
  if (
    process.env.CRON_SECRET &&
    authHeader !== `Bearer ${process.env.CRON_SECRET}`
  ) {
    return NextResponse.json({ error: '인증 실패' }, { status: 401 })
  }

  const items = await fetchPolicyNews()
  const relevant = filterRelevant(items)

  console.log(
    `[cron/check-policy] ${new Date().toISOString()} — ` +
    `전체 ${items.length}건, 관련 ${relevant.length}건`,
  )

  if (relevant.length > 0) {
    console.log('[cron/check-policy] 주목할 정책 뉴스:')
    relevant.forEach((item, i) => {
      console.log(`  ${i + 1}. [${item.source}] ${item.title} (${item.pubDate})`)
      if (item.link) console.log(`     ${item.link}`)
    })

    // 슬랙 웹훅이 설정된 경우 알림 발송
    if (process.env.SLACK_WEBHOOK_URL) {
      await sendSlackAlert(relevant)
    }
  }

  return NextResponse.json({
    ok: true,
    checkedAt: new Date().toISOString(),
    total: items.length,
    relevant: relevant.length,
  })
}

async function sendSlackAlert(items: Awaited<ReturnType<typeof filterRelevant>>) {
  const text =
    `*[PropTax AI] 부동산 세제 관련 뉴스 ${items.length}건 감지*\n\n` +
    items
      .slice(0, 5)
      .map((i) => `• [${i.source}] <${i.link}|${i.title}>\n  ${i.pubDate}`)
      .join('\n\n') +
    (items.length > 5 ? `\n\n외 ${items.length - 5}건 더 있습니다.` : '') +
    '\n\n정책 변경 여부를 확인하고 필요시 policyConfig 환경변수를 업데이트하세요.'

  await fetch(process.env.SLACK_WEBHOOK_URL!, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  }).catch((err) => console.error('[cron] Slack 알림 실패:', err))
}
