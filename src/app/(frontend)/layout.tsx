import type { Metadata } from 'next'
import Link from '@/components/Link'
import Script from 'next/script'
import React from 'react'

import { SiteHeader } from '@/components/SiteHeader'
import { ADSENSE_CLIENT, getClient, SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, SITE_URL } from '@/lib/payload'

import './styles.css'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_TITLE, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  keywords: [
    '살림핀다',
    '전기요금 계산기',
    '도시가스요금 계산기',
    '수도요금 계산기',
    '공과금 계산',
    '전기세 누진세 계산',
    '가스비 절약',
    '수도요금 감면',
    '다자녀 전기요금 할인',
    '출산가구 감면제도',
    '생활요금 계산기',
    '한전 요금표',
  ],
  applicationName: SITE_NAME,
  authors: [{ name: '살림핀다' }],
  other: { 'google-adsense-account': ADSENSE_CLIENT },
  robots: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
  // Prices must not turn into phone links on mobile browsers.
  formatDetection: { telephone: false },
  icons: { icon: '/favicon.ico', apple: '/apple-touch-icon.png' },
  openGraph: {
    siteName: SITE_NAME,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    type: 'website',
    locale: 'ko_KR',
    url: '/',
    images: [{ url: '/og-default.png', width: 1200, height: 630 }],
  },
  twitter: { card: 'summary_large_image', images: ['/og-default.png'] },
  alternates: {
    types: { 'application/rss+xml': '/rss.xml' },
  },
}

const GA_ID = process.env.NEXT_PUBLIC_GA_ID

// Menus live in D1, which is empty during the build.
export const dynamic = 'force-dynamic'

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const payload = await getClient()
  const nav = await payload.findGlobal({ slug: 'navigation' })

  return (
    <html lang="ko">
      <head>
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@graph': [
                {
                  '@type': 'WebSite',
                  '@id': 'https://pinda.kr/#website',
                  url: 'https://pinda.kr',
                  name: '살림핀다',
                  description: '전기·도시가스·수도 공식 요금 계산기 및 공과금 감면제도 안내',
                  inLanguage: 'ko-KR',
                },
                {
                  '@type': 'WebApplication',
                  name: '살림핀다 생활요금 계산기',
                  url: 'https://pinda.kr',
                  applicationCategory: 'UtilityApplication',
                  operatingSystem: 'All',
                  offers: {
                    '@type': 'Offer',
                    price: '0',
                    priceCurrency: 'KRW',
                  },
                },
              ],
            }),
          }}
        />
        <script
          async
          crossOrigin="anonymous"
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
        />
      </head>
      <body>
        <a className="skip" href="#main">
          본문 바로가기
        </a>
        <SiteHeader items={nav.header ?? []} siteName={SITE_NAME} />
        <main id="main">{children}</main>
        <footer className="site-footer">
          <div className="frame">
            <div className="site-footer__row">
              <strong>{SITE_NAME}</strong>
              <nav aria-label="하단 메뉴" className="site-footer__nav">
                {nav.footer?.map((item) => (
                  <Link href={item.url} key={item.id ?? item.url}>
                    {item.label}
                  </Link>
                ))}
              </nav>
              <span>협업문의 <a href="mailto:contact@adbles.com">contact@adbles.com</a></span>
              <span>© {new Date().getFullYear()} {SITE_NAME}</span>
            </div>
            <p className="site-footer__note">
              공식 요금표를 직접 확인해 정리하는 정보 사이트입니다. 한국전력, 도시가스사, 수도사업본부 등 어떤 기관과도
              관계가 없습니다. 실제 청구액은 각 기관의 고지서를 기준으로 합니다. 사이트의 인물과 집 사진은 AI로 만든 연출
              이미지입니다.
            </p>
          </div>
        </footer>
        {GA_ID ? (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
            <Script id="ga" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${GA_ID}');`}
            </Script>
          </>
        ) : null}
      </body>
    </html>
  )
}
