import type { Metadata } from "next"
import { ZonStudio } from "@/components/zon-studio"

export const metadata: Metadata = {
  title: "1.zon 세팅",
  description: "세실리아 사설서버 플레이어 파일의 캐릭터, W-엔진, 디스크를 고칩니다.",
}

export default function ZonPage() {
  return <ZonStudio />
}
