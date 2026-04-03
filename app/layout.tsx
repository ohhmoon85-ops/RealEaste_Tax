import type { Metadata } from 'next'
import './globals.css'
import { Navigation } from '@/components/Navigation'
import { Footer } from '@/components/Footer'
import { Toaster } from 'react-hot-toast'

export const metadata: Metadata = {
  title: {
    default: 'PropTax AI — AI 기반 부동산 세금 계산기',
    template: '%s | PropTax AI',
  },
  description:
    '양도소득세 계산기, 1세대 1주택 비과세 진단, AI 절세 시나리오 비교. 복잡한 부동산 세금을 쉽고 정확하게.',
  keywords: [
    '양도소득세 계산기',
    '1세대1주택 비과세 조건',
    '부동산 세금',
    '양도세 계산',
    '비과세 요건',
    '장기보유특별공제',
    '부동산 절세',
    'PropTax AI',
  ],
  openGraph: {
    type: 'website',
    locale: 'ko_KR',
    url: 'https://proptax.ai',
    siteName: 'PropTax AI',
    title: 'PropTax AI — AI 기반 부동산 세금 계산기',
    description:
      '양도소득세 계산기, 1세대 1주택 비과세 진단, AI 절세 시나리오 비교.',
  },
  robots: {
    index: true,
    follow: true,
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ko">
      <head>
        <link rel="preconnect" href="https://cdn.jsdelivr.net" />
        <link
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css"
          rel="stylesheet"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'WebApplication',
              name: 'PropTax AI',
              description: 'AI 기반 부동산 세무·금융 통합 솔루션',
              applicationCategory: 'FinanceApplication',
              offers: {
                '@type': 'Offer',
                price: '0',
                priceCurrency: 'KRW',
              },
            }),
          }}
        />
      </head>
      <body className="min-h-screen bg-gray-50 font-sans">
        <Navigation />
        <main className="pt-16">{children}</main>
        <Footer />
        <Toaster
          position="top-center"
          toastOptions={{
            duration: 4000,
            style: {
              borderRadius: '12px',
              fontSize: '14px',
            },
          }}
        />
      </body>
    </html>
  )
}
