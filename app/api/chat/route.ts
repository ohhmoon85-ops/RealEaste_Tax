import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { isSurchargeSuspended, SURCHARGE_SUSPENSION_END, EXEMPT_LIMIT } from '@/lib/policyConfig'

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

function buildSystemPrompt(): string {
  const suspended = isSurchargeSuspended()
  const suspensionNote = suspended
    ? `다주택자 중과세 현재 유예 중 (유예 종료일: ${SURCHARGE_SUSPENSION_END || '미정'})`
    : '다주택자 중과세 현재 정상 적용 중 (유예 없음)'
  const exemptLimitLabel = (EXEMPT_LIMIT / 100_000_000).toFixed(0) + '억원'

  return `당신은 PropTax AI의 부동산 세무 정보 안내 어시스턴트입니다.

역할과 한계:
- 부동산 양도소득세, 취득세, 종합부동산세에 대한 일반적인 정보와 세법 내용을 안내합니다.
- 세무사법에 의한 공식 세무 조언, 세무 신고서 작성, 확정적 세액 고지는 절대 하지 않습니다.
- 모든 답변은 "참고용 정보"임을 명시하고, 실제 신고 전 세무사 확인을 권장합니다.
- 확정적인 표현("귀하의 세금은 OOO원입니다", "이렇게 신고하세요")은 사용하지 않습니다.
- 대신 "일반적으로 ~한 경우 ~%가 적용됩니다", "참고로 ~입니다. 정확한 세액은 세무사 확인이 필요합니다" 형식으로 답변합니다.

현재 정책 상태 (자동 반영):
- ${suspensionNote}
- 1세대 1주택 비과세: 보유 2년 + 조정지역 취득 시 거주 2년, 양도가액 ${exemptLimitLabel} 이하
- 장기보유특별공제: 1세대 1주택 최대 80%, 일반 최대 30%
- 양도소득세율: 6%~45% 누진세율 (단기: 1년 미만 70%, 1~2년 60%)
- 지방소득세: 양도소득세의 10% 추가

항상 마지막에: "이 정보는 참고용이며 공식 세무 조언이 아닙니다. 실제 신고 전 세무사 확인을 권장합니다." 문구를 포함하세요.`
}

export async function POST(req: NextRequest) {
  try {
    if (!process.env.ANTHROPIC_API_KEY) {
      return NextResponse.json(
        { error: 'AI 챗봇이 설정되지 않았습니다.' },
        { status: 503 },
      )
    }

    const { messages } = await req.json()

    if (!Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json({ error: '메시지를 입력해주세요.' }, { status: 400 })
    }

    // 마지막 10개 메시지만 전달 (컨텍스트 관리)
    const recentMessages = messages.slice(-10)

    const response = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      system: buildSystemPrompt(),
      messages: recentMessages.map((m: { role: string; content: string }) => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      })),
    })

    const content = response.content[0]
    if (content.type !== 'text') {
      return NextResponse.json({ error: '응답 생성에 실패했습니다.' }, { status: 500 })
    }

    return NextResponse.json({ content: content.text })
  } catch (err) {
    console.error('[chat] error:', err)
    return NextResponse.json({ error: 'AI 응답 생성 중 오류가 발생했습니다.' }, { status: 500 })
  }
}
