/**
 * 부동산 정책 뉴스 크롤러
 *
 * 정부 공식 RSS 피드를 수집하고, 부동산 세제 관련 키워드로 필터링합니다.
 * - 정책브리핑 (korea.kr)       : 국무조정실 보도자료 RSS
 * - 국토교통부 (molit.go.kr)    : 국토부 보도자료 RSS
 * - 기획재정부 (moef.go.kr)     : 기재부 보도자료 RSS
 */

export interface PolicyNewsItem {
  source: string
  title: string
  link: string
  pubDate: string
  description: string
  isRelevant: boolean
}

export interface CrawlResult {
  items: PolicyNewsItem[]
  checkedAt: string
  sources: { name: string; url: string; ok: boolean; count: number }[]
}

// ── 모니터링 대상 RSS 소스 ─────────────────────────────────────────

const RSS_SOURCES = [
  {
    name: '정책브리핑',
    url: 'https://www.korea.kr/rss/pressReleaseRss.do',
  },
  {
    name: '국토교통부',
    url: 'https://www.molit.go.kr/portal/policyNews/rss.do',
  },
  {
    name: '기획재정부',
    url: 'https://www.moef.go.kr/nw/nes/nesRss.do',
  },
]

// ── 부동산 세제 관련 키워드 ───────────────────────────────────────

const POLICY_KEYWORDS = [
  '양도소득세',
  '양도세',
  '다주택자',
  '중과세',
  '비과세',
  '조정대상지역',
  '취득세',
  '종합부동산세',
  '종부세',
  '장기보유특별공제',
  '부동산 세제',
  '세율 인상',
  '세율 인하',
  '세법 개정',
  '주택 세금',
  '임대주택 세제',
]

// ── RSS 파서 ──────────────────────────────────────────────────────

function extractTag(xml: string, tag: string): string {
  // CDATA 포함/비포함 모두 처리
  const re = new RegExp(
    `<${tag}[^>]*>(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?<\\/${tag}>`,
    'i',
  )
  const m = re.exec(xml)
  return m ? m[1].replace(/<[^>]+>/g, '').trim() : ''
}

function parseRSSItems(xml: string): Array<{
  title: string
  link: string
  pubDate: string
  description: string
}> {
  const items: Array<{ title: string; link: string; pubDate: string; description: string }> = []
  const re = /<item>([\s\S]*?)<\/item>/g
  let match
  while ((match = re.exec(xml)) !== null) {
    const block = match[1]
    const title = extractTag(block, 'title')
    if (!title) continue
    items.push({
      title,
      link: extractTag(block, 'link'),
      pubDate: extractTag(block, 'pubDate'),
      description: extractTag(block, 'description').slice(0, 300),
    })
  }
  return items
}

function isRelevant(title: string, description: string): boolean {
  const text = `${title} ${description}`.toLowerCase()
  return POLICY_KEYWORDS.some((kw) => text.includes(kw.toLowerCase()))
}

// ── 메인 크롤 함수 ────────────────────────────────────────────────

export async function fetchPolicyNews(): Promise<PolicyNewsItem[]> {
  const allItems: PolicyNewsItem[] = []

  await Promise.allSettled(
    RSS_SOURCES.map(async ({ name, url }) => {
      try {
        const res = await fetch(url, {
          headers: { 'User-Agent': 'PropTaxAI-PolicyMonitor/1.0' },
          signal: AbortSignal.timeout(8_000),
        })
        if (!res.ok) return

        const xml = await res.text()
        const parsed = parseRSSItems(xml)

        for (const item of parsed) {
          allItems.push({
            source: name,
            ...item,
            isRelevant: isRelevant(item.title, item.description),
          })
        }
      } catch {
        // 소스 접근 실패는 조용히 무시 (다른 소스는 계속 처리)
      }
    }),
  )

  // 관련 기사 우선, 날짜 최신순 정렬
  return allItems.sort((a, b) => {
    if (a.isRelevant !== b.isRelevant) return a.isRelevant ? -1 : 1
    return new Date(b.pubDate || 0).getTime() - new Date(a.pubDate || 0).getTime()
  })
}

/** 관련 기사만 추출 */
export function filterRelevant(items: PolicyNewsItem[]): PolicyNewsItem[] {
  return items.filter((i) => i.isRelevant)
}
