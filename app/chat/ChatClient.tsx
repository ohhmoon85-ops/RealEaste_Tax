'use client'

import { useState, useRef, useEffect } from 'react'
import { Send, Bot, User, AlertTriangle } from 'lucide-react'
import { cn } from '@/lib/utils'
import toast from 'react-hot-toast'

interface Message {
  role: 'user' | 'assistant'
  content: string
}

const SUGGESTED_QUESTIONS = [
  '1세대 1주택 비과세 조건이 뭔가요?',
  '다주택자 양도세 중과세는 지금도 적용되나요?',
  '장기보유특별공제 최대 몇 %인가요?',
  '일시적 2주택 특례란 무엇인가요?',
]

export function ChatClient() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content:
        '안녕하세요! PropTax AI 세무 안내 챗봇입니다.\n\n부동산 양도세, 취득세, 종부세에 관한 일반적인 세법 정보를 안내해드립니다.\n\n⚠️ 이 챗봇은 참고용 정보를 제공하며, 세무사법에 의한 공식 세무 조언이 아닙니다. 실제 세무 신고 전 반드시 공인 세무사의 확인을 받으시기 바랍니다.',
    },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = async (text?: string) => {
    const content = text ?? input.trim()
    if (!content || loading) return

    const userMessage: Message = { role: 'user', content }
    const newMessages = [...messages, userMessage]
    setMessages(newMessages)
    setInput('')
    setLoading(true)

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: newMessages }),
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error ?? '응답 오류')
      }

      const data = await res.json()
      setMessages((m) => [...m, { role: 'assistant', content: data.content }])
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'AI 응답 중 오류가 발생했습니다.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-1 flex-col">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-6">
        <div className="mx-auto max-w-3xl space-y-4">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={cn('flex items-start gap-3', msg.role === 'user' && 'flex-row-reverse')}
            >
              <div className={cn(
                'flex h-7 w-7 shrink-0 items-center justify-center rounded-full',
                msg.role === 'assistant' ? 'bg-blue-600' : 'bg-gray-200',
              )}>
                {msg.role === 'assistant'
                  ? <Bot className="h-4 w-4 text-white" />
                  : <User className="h-4 w-4 text-gray-600" />}
              </div>
              <div className={cn(
                'max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed',
                msg.role === 'assistant'
                  ? 'bg-white shadow-sm border border-gray-100 text-gray-800'
                  : 'bg-blue-600 text-white',
              )}>
                {msg.content.split('\n').map((line, j) => (
                  <span key={j}>
                    {line}
                    {j < msg.content.split('\n').length - 1 && <br />}
                  </span>
                ))}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-start gap-3">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-600">
                <Bot className="h-4 w-4 text-white" />
              </div>
              <div className="rounded-2xl border border-gray-100 bg-white px-4 py-3 shadow-sm">
                <div className="flex gap-1">
                  {[0, 1, 2].map((i) => (
                    <div
                      key={i}
                      className="h-2 w-2 rounded-full bg-gray-300 animate-bounce"
                      style={{ animationDelay: `${i * 0.15}s` }}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Disclaimer */}
      <div className="border-t border-amber-100 bg-amber-50 px-4 py-2 sm:px-6">
        <div className="mx-auto flex max-w-3xl items-center gap-1.5 text-xs text-amber-700">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
          참고용 정보 제공 서비스 — 공식 세무 조언이 아닙니다
        </div>
      </div>

      {/* Suggested questions */}
      {messages.length === 1 && (
        <div className="border-t border-gray-100 bg-white px-4 py-3 sm:px-6">
          <div className="mx-auto max-w-3xl">
            <p className="mb-2 text-xs text-gray-400">자주 묻는 질문</p>
            <div className="flex flex-wrap gap-2">
              {SUGGESTED_QUESTIONS.map((q) => (
                <button
                  key={q}
                  onClick={() => sendMessage(q)}
                  className="rounded-full border border-gray-200 bg-white px-3 py-1.5 text-xs text-gray-700 hover:border-blue-300 hover:text-blue-700 transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Input */}
      <div className="border-t border-gray-100 bg-white px-4 py-3 sm:px-6">
        <div className="mx-auto flex max-w-3xl gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && sendMessage()}
            placeholder="양도세 관련 질문을 입력하세요..."
            disabled={loading}
            className="input-field flex-1"
          />
          <button
            onClick={() => sendMessage()}
            disabled={!input.trim() || loading}
            className="btn-primary shrink-0 px-4"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
