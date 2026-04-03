import { NextRequest, NextResponse } from 'next/server'
import { fetchPolicyNews, type PolicyNewsItem } from '@/lib/policyCrawler'

export async function POST(req: NextRequest) {
  const { password } = await req.json().catch(() => ({ password: '' }))

  if (!process.env.ADMIN_PASSWORD || password !== process.env.ADMIN_PASSWORD) {
    return NextResponse.json({ error: '인증 실패' }, { status: 401 })
  }

  const items = await fetchPolicyNews()
  return NextResponse.json({ items, checkedAt: new Date().toISOString() })
}
