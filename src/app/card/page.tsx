import type { Metadata } from "next"
import { MaterialStudio } from "@/components/material-studio"

export const metadata: Metadata = {
  title: "재료 카드",
  description: "젠레스 존 제로 육성 재료 수량을 카드 이미지로 저장합니다.",
}

export default function CardPage() {
  return <MaterialStudio />
}
