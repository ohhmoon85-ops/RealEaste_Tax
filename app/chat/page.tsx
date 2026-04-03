import type { Metadata } from 'next'
import { ChatClient } from './ChatClient'

export const metadata: Metadata = {
  title: 'AI 세무 챗봇',
  description: '부동산 양도세, 취득세, 종부세에 관한 궁금한 점을 AI에게 물어보세요.',
}

export default function ChatPage() {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-col bg-gray-50">
      <div className="border-b border-gray-100 bg-white px-4 py-4 sm:px-6">
        <div className="mx-auto max-w-3xl">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-600">
              <span className="text-sm font-bold text-white">AI</span>
            </div>
            <div>
              <h1 className="text-base font-semibold text-gray-900">AI 세무 챗봇</h1>
              <p className="text-xs text-gray-500">부동산 세무 정보 안내 (참고용)</p>
            </div>
          </div>
        </div>
      </div>
      <ChatClient />
    </div>
  )
}
