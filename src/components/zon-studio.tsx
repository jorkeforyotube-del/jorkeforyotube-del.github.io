"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { CharacterBoard } from "@/components/character-board"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { loadKits, ZON_KIT_KEY, zonKit } from "@/lib/presets"
import { buildPlayerZon } from "@/lib/zon-file"

export function ZonStudio() {
  const [source, setSource] = useState("")
  const [status, setStatus] = useState("원본 1.zon을 읽는 중입니다.")
  const [errors, setErrors] = useState<string[]>([])
  const [changed, setChanged] = useState<string[]>([])

  useEffect(() => {
    let cancel = false
    fetch("/player/1.zon")
      .then((response) => {
        if (!response.ok) throw new Error(String(response.status))
        return response.text()
      })
      .then((text) => {
        if (cancel) return
        setSource(text)
        setStatus("원본을 읽었습니다. 캐릭터를 고친 뒤 1.zon을 저장하세요.")
      })
      .catch(() => {
        if (!cancel) setStatus("원본 1.zon을 읽지 못했습니다. public/player/1.zon 을 확인하세요.")
      })
    return () => {
      cancel = true
    }
  }, [])

  function build() {
    const kits = loadKits(ZON_KIT_KEY)
    return buildPlayerZon(source, kits)
  }

  function check() {
    if (!source) return
    const result = build()
    setErrors(result.errors)
    setChanged(result.changed)
    setStatus(
      result.errors.length
        ? "고칠 항목이 있어 파일을 만들지 않았습니다."
        : result.changed.length
          ? `${result.changed.length}명 세팅을 원본에 반영할 수 있습니다.`
          : "저장한 세팅이 없습니다. 원본 그대로 내려받습니다.",
    )
  }

  function download() {
    if (!source) return
    const result = build()
    setErrors(result.errors)
    setChanged(result.changed)
    if (result.errors.length) {
      setStatus("고칠 항목이 있어 파일을 만들지 않았습니다.")
      return
    }
    const blob = new Blob([result.text], { type: "text/plain;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = "1.zon"
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    setStatus("1.zon 저장을 요청했습니다. zig-out/bin에 두고 서버를 끈 뒤 pack-player로 1.bin에 넣으세요.")
  }

  return (
    <div className="zzz-shell min-h-screen text-white">
      <div className="zzz-hazard" aria-hidden />
      <header className="flex flex-wrap items-end justify-between gap-4 px-[5%] py-8">
        <div>
          <p className="text-[11px] font-bold tracking-[0.35em] text-[#f4ee2a]">ZIGIE // PLAYER</p>
          <h1 className="mt-1 text-4xl text-white sm:text-5xl">1.zon 세팅</h1>
          <p className="mt-2 max-w-xl text-sm text-[#d6d6d6]">
            캐릭터 레벨, 승급, 돌파, 잠재력 각성, W-엔진, 디스크를 고르면 사설서버 플레이어 파일로 만듭니다.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/" className="inline-flex h-8 items-center border-2 border-[#f4ee2a] bg-black px-2.5 text-sm font-bold text-white hover:bg-[#f4ee2a] hover:text-black">
            명령 콘솔
          </Link>
          <Badge>오프라인 · 파일만 생성</Badge>
        </div>
      </header>

      <main className="mx-auto grid max-w-[1300px] gap-6 px-4 py-7 lg:grid-cols-[minmax(0,1.3fr)_minmax(340px,1fr)] lg:px-7">
        <section className="zzz-panel py-5 pr-5 pl-7">
          <CharacterBoard
            uid="1"
            prefix=""
            onStatus={setStatus}
            storageKey={ZON_KIT_KEY}
            freshKit={zonKit}
            showCommands={false}
            showWeaponMeta={false}
            showGrowth
          />
        </section>

        <aside className="lg:sticky lg:top-5 lg:self-start">
          <article className="zzz-panel py-5 pr-5 pl-7">
            <h2 className="text-lg font-medium">1.zon</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#d6d6d6]">
              손대지 않은 캐릭터, 도시, 시간, 파티, 창고 디스크는 원본 그대로입니다. 장착한 W-엔진은 창고 목록에서 하나 빠집니다.
            </p>
            <p className="mt-3 text-xs leading-relaxed text-[#d6d6d6]">
              디스크 레벨과 W-엔진 레벨은 이 파일에 없습니다. 디스크는 세트, 주옵션, 부옵션 강화 횟수만 들어가고 서버가 기본 수치를 채웁니다. 등급은 S입니다.
            </p>
            <pre className="mt-3 overflow-x-auto border border-white/15 bg-black/40 p-3 text-[11px] leading-relaxed text-[#d6d6d6]">{`zigie print-player zigie-storage\\players\\1.bin --output=1.zon
zigie pack-player 1.zon --output=zigie-storage\\players\\1.bin`}</pre>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button type="button" disabled={!source} onClick={download}>1.zon 저장</Button>
              <Button type="button" variant="outline" disabled={!source} onClick={check}>반영 확인</Button>
            </div>
            <p className="mt-3 min-h-5 text-xs text-primary" role="status">{status}</p>
            {changed.length ? (
              <p className="text-xs leading-relaxed text-[#d6d6d6]">반영: {changed.join(", ")}</p>
            ) : null}
            <div className="mt-2 space-y-1 text-xs text-red-300">
              {errors.map((error) => <p key={error}>{error}</p>)}
            </div>
          </article>
        </aside>
      </main>
    </div>
  )
}
