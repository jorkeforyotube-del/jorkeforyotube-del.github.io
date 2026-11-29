import type { Metadata } from "next"
import { Black_Han_Sans, Noto_Sans_KR } from "next/font/google"
import "./globals.css"

const display = Black_Han_Sans({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-display",
})

const sans = Noto_Sans_KR({
  weight: ["400", "500", "700"],
  subsets: ["latin"],
  variable: "--font-sans-kr",
})

export const metadata: Metadata = {
  title: "ZZZ 명령어 스튜디오",
  description: "W-엔진 전용 캐릭터와 돌파 대상을 고르고 ctl 명령어를 확인합니다.",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ko" className={`dark ${display.variable} ${sans.variable}`}>
      <body className="antialiased" suppressHydrationWarning>
        {children}
      </body>
    </html>
  )
}
