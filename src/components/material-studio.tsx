"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { agents, type Agent } from "@/data/agents"
import { baseStats } from "@/data/base-stats"
import { drawCard, type CardArt, type CardFonts } from "@/lib/card-draw"
import {
  CARD_H,
  CARD_W,
  MAX_SLOTS,
  applyExample,
  applyPromotion60,
  applySkillsMax,
  clearQuantities,
  canvasFontStack,
  clampImagePlace,
  defaultPlace,
  defaultSlots,
  getMaterial,
  materialChoices,
  parseCount,
  retargetSlots,
  statsFromBase,
  type CardSlot,
  type StatChip,
} from "@/lib/card-model"

const STORAGE_KEY = "zzz-material-card-v1"

type SaveShape = {
  agentId: number
  name: string
  rank: "S" | "A"
  imageX: number
  imageY: number
  imageScale: number
  slots: CardSlot[]
  stats: StatChip[]
  footer1: string
  footer2: string
  showMark: boolean
  portrait: string | null
}

const ellen = agents.find((agent) => agent.en === "Ellen") ?? agents[0]

function displayName(agent: Agent) {
  return agent.en.toUpperCase()
}

function fresh(agent: Agent): SaveShape {
  const place = defaultPlace()
  return {
    agentId: agent.id,
    name: displayName(agent),
    rank: agent.rank,
    imageX: place.x,
    imageY: place.y,
    imageScale: place.scale,
    slots: defaultSlots(agent.elements[0] ?? "물리", agent.specialty),
    stats: statsFromBase(baseStats[agent.id]),
    footer1: "",
    footer2: "",
    showMark: true,
    portrait: null,
  }
}

export function MaterialStudio() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const iconCache = useRef(new Map<string, HTMLImageElement>())
  const [draft, setDraft] = useState<SaveShape>(() => fresh(ellen))
  const [query, setQuery] = useState("")
  const [everything, setEverything] = useState(false)
  const [ready, setReady] = useState(false)
  const [status, setStatus] = useState("수량을 고치고 PNG로 저장합니다. 그림은 이 브라우저에만 남습니다.")
  const [fonts, setFonts] = useState<CardFonts>({ display: "sans-serif", sans: "sans-serif" })

  const agent = agents.find((item) => item.id === draft.agentId) ?? ellen
  const element = agent.elements[0] ?? "물리"
  const choices = useMemo(
    () => materialChoices(element, agent.specialty, everything),
    [element, agent.specialty, everything],
  )

  useEffect(() => {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw) {
      try {
        const saved = JSON.parse(raw) as Partial<SaveShape>
        const found = saved && typeof saved.agentId === "number"
          ? agents.find((item) => item.id === saved.agentId)
          : undefined
        if (found && Array.isArray(saved.slots)) {
          const base = fresh(found)
          const place = clampImagePlace({ x: saved.imageX, y: saved.imageY, scale: saved.imageScale })
          setDraft({
            ...base,
            ...saved,
            agentId: found.id,
            rank: saved.rank === "A" || saved.rank === "S" ? saved.rank : found.rank,
            imageX: place.x,
            imageY: place.y,
            imageScale: place.scale,
            slots: saved.slots.slice(0, MAX_SLOTS).flatMap((slot) => {
              if (!slot || typeof slot.materialId !== "string" || !getMaterial(slot.materialId)) return []
              const qty = Number(slot.qty)
              return [{
                materialId: slot.materialId,
                qty: Number.isFinite(qty) ? Math.max(0, Math.round(qty)) : 0,
                icon: typeof slot.icon === "string" ? slot.icon : null,
              }]
            }),
            stats: Array.isArray(saved.stats) && saved.stats.length ? saved.stats as StatChip[] : base.stats,
            portrait: typeof saved.portrait === "string" ? saved.portrait : null,
          })
        }
      } catch {
        window.localStorage.removeItem(STORAGE_KEY)
      }
    }
    setReady(true)
  }, [])

  useEffect(() => {
    const korean = ["Malgun Gothic", "Apple SD Gothic Neo", "Noto Sans CJK KR", "sans-serif"]
    const display = canvasFontStack(
      getComputedStyle(document.documentElement).getPropertyValue("--font-display"),
      korean,
    )
    const sans = canvasFontStack(
      getComputedStyle(document.documentElement).getPropertyValue("--font-sans-kr"),
      korean,
    )
    const apply = () => setFonts((current) => (
      current.display === display && current.sans === sans ? current : { display, sans }
    ))
    apply()
    const faces = [
      `400 64px ${display}`,
      `400 76px ${display}`,
      `500 22px ${sans}`,
      `700 32px ${sans}`,
    ]
    void Promise.all(faces.map((face) => document.fonts.load(face))).then(apply)
    const onDone = () => apply()
    document.fonts.addEventListener("loadingdone", onDone)
    return () => document.fonts.removeEventListener("loadingdone", onDone)
  }, [])

  useEffect(() => {
    if (!ready) return
    const payload: SaveShape = { ...draft, portrait: draft.portrait && draft.portrait.length < 1_800_000 ? draft.portrait : null }
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
    } catch {
      setStatus("브라우저 저장 공간이 부족해 초상은 이번 화면에서만 유지됩니다.")
    }
  }, [draft, ready])

  useEffect(() => {
    let cancel = false
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    async function paint() {
      await Promise.all([
        document.fonts.load(`400 76px ${fonts.display}`),
        document.fonts.load(`700 32px ${fonts.sans}`),
        document.fonts.ready,
      ]).catch(() => undefined)
      if (cancel) return
      const agentImage = await loadImage(iconCache.current, agent.image).catch(() => null)
      const portrait = draft.portrait ? await loadImage(iconCache.current, draft.portrait).catch(() => null) : null
      const icons = new Map<string, CanvasImageSource>()
      await Promise.all(draft.slots.map(async (slot) => {
        if (!slot.icon) return
        const image = await loadImage(iconCache.current, slot.icon).catch(() => null)
        if (image) icons.set(slot.icon!, image)
      }))
      if (cancel || !ctx) return
      const art: CardArt = { agent: agentImage, portrait, icons }
      drawCard(ctx, {
        name: draft.name,
        element,
        rank: draft.rank,
        place: { x: draft.imageX, y: draft.imageY, scale: draft.imageScale },
        slots: draft.slots,
        stats: draft.stats,
        footer1: draft.footer1,
        footer2: draft.footer2,
        showMark: draft.showMark,
        seed: agent.id,
      }, art, fonts)
    }

    void paint()
    return () => {
      cancel = true
    }
  }, [agent, draft, element, fonts])

  const shownAgents = useMemo(() => {
    const q = query.trim().toLowerCase()
    return agents.filter((item) => {
      if (!q) return true
      return `${item.name} ${item.en} ${item.specialty} ${item.elements.join(" ")}`.toLowerCase().includes(q)
    })
  }, [query])

  function update(patch: Partial<SaveShape>) {
    setDraft((current) => ({ ...current, ...patch }))
  }

  function pickAgent(next: Agent) {
    setDraft((current) => ({
      ...current,
      agentId: next.id,
      name: displayName(next),
      rank: next.rank,
      slots: retargetSlots(current.slots, next.elements[0] ?? "물리", next.specialty),
      stats: statsFromBase(baseStats[next.id]),
    }))
    setStatus(`${next.name} 재료 칸을 ${next.elements[0] ?? "속성"} · ${next.specialty} 기준으로 바꿨습니다.`)
  }

  function patchSlot(index: number, patch: Partial<CardSlot>) {
    setDraft((current) => ({
      ...current,
      slots: current.slots.map((slot, slotIndex) => (slotIndex === index ? { ...slot, ...patch } : slot)),
    }))
  }

  function moveSlot(index: number, direction: -1 | 1) {
    setDraft((current) => {
      const target = index + direction
      if (target < 0 || target >= current.slots.length) return current
      const slots = current.slots.slice()
      const [item] = slots.splice(index, 1)
      slots.splice(target, 0, item)
      return { ...current, slots }
    })
  }

  async function onPortrait(file: File | undefined) {
    if (!file) return
    if (!file.type.startsWith("image/")) {
      setStatus("이미지 파일만 올릴 수 있습니다.")
      return
    }
    const portrait = await shrinkImage(file, 1400)
    update({ portrait })
    setStatus("올린 그림으로 카드 상단을 채웁니다.")
  }

  async function onSlotIcon(index: number, file: File | undefined) {
    if (!file) return
    if (!file.type.startsWith("image/")) {
      setStatus("이미지 파일만 올릴 수 있습니다.")
      return
    }
    const icon = await shrinkImage(file, 256)
    patchSlot(index, { icon })
  }

  async function exportPng(copy: boolean) {
    const canvas = canvasRef.current
    if (!canvas) return
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"))
    if (!blob) {
      setStatus("이미지를 만들지 못했습니다.")
      return
    }
    if (copy && navigator.clipboard && "ClipboardItem" in window) {
      try {
        await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })])
        setStatus("카드 이미지를 클립보드에 복사했습니다.")
        return
      } catch {
        setStatus("클립보드 복사가 막혀 파일로 저장합니다.")
      }
    }
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `${agent.en.toLowerCase()}-materials.png`
    link.click()
    URL.revokeObjectURL(url)
    setStatus(`${agent.name} 재료 카드를 PNG로 저장했습니다.`)
  }

  const groups = groupChoices(choices)

  return (
    <div className="zzz-shell min-h-screen text-white">
      <div className="zzz-hazard" aria-hidden />
      <header className="flex flex-wrap items-end justify-between gap-4 px-[5%] py-8">
        <div>
          <p className="text-[11px] font-bold tracking-[0.35em] text-[#f4ee2a]">NEW ERIDU // PROXY</p>
          <h1 className="mt-1 text-4xl text-white sm:text-5xl">재료 카드</h1>
          <p className="mt-2 max-w-xl text-sm text-[#d6d6d6]">
            에이전트와 수량을 고르면 육성 재료 카드가 바로 그려집니다. 서버로 보내지 않습니다.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/" className="inline-flex h-8 items-center border-2 border-[#f4ee2a] bg-black px-2.5 text-sm font-bold text-white hover:bg-[#f4ee2a] hover:text-black">
            명령 콘솔
          </Link>
          <Badge>오프라인 · 이미지만 저장</Badge>
        </div>
      </header>

      <main className="mx-auto grid max-w-[1280px] gap-6 px-4 pb-16 lg:grid-cols-[minmax(0,1fr)_420px] lg:px-7">
        <section className="space-y-5">
          <article className="zzz-panel py-5 pr-5 pl-7">
            <h2 className="mb-3 text-lg font-medium">01 / 에이전트</h2>
            <Input
              value={query}
              placeholder="이름, 특성, 속성"
              aria-label="에이전트 검색"
              onChange={(event) => setQuery(event.target.value)}
            />
            <div className="mt-3 grid max-h-64 grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3">
              {shownAgents.map((item) => {
                const selected = item.id === agent.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => pickAgent(item)}
                    className={`flex items-center gap-2 border-2 p-2 text-left ${
                      selected ? "border-[#f4ee2a] bg-black" : "border-[#2a2a2a] bg-black hover:border-white"
                    }`}
                  >
                    <Image src={item.image} alt="" width={36} height={36} className="size-9 shrink-0 object-contain" />
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold">{item.name}</span>
                      <span className="block truncate text-[11px] text-[#d6d6d6]">
                        {item.rank} · {item.elements.join("/")} · {item.specialty}
                      </span>
                    </span>
                  </button>
                )
              })}
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="block text-[11px] font-bold tracking-wide text-[#f4ee2a]">
                카드 이름
                <Input className="mt-1.5" value={draft.name} onChange={(event) => update({ name: event.target.value })} />
              </label>
              <div className="text-[11px] font-bold tracking-wide text-[#f4ee2a]">
                등급
                <div className="mt-1.5 flex gap-2">
                  {(["S", "A"] as const).map((rank) => (
                    <Button
                      key={rank}
                      type="button"
                      variant={draft.rank === rank ? "default" : "outline"}
                      onClick={() => update({ rank })}
                    >
                      {rank}급
                    </Button>
                  ))}
                </div>
              </div>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <PlaceSlider label="그림 가로" min={-500} max={500} value={draft.imageX} onChange={(imageX) => update({ imageX })} />
              <PlaceSlider label="그림 세로" min={-400} max={400} value={draft.imageY} onChange={(imageY) => update({ imageY })} />
              <PlaceSlider label="그림 크기" min={40} max={240} value={Math.round(draft.imageScale * 100)} onChange={(value) => update({ imageScale: value / 100 })} />
            </div>
            <Button
              className="mt-3"
              type="button"
              variant="outline"
              onClick={() => {
                const place = defaultPlace()
                update({ imageX: place.x, imageY: place.y, imageScale: place.scale })
              }}
            >
              그림 위치 되돌리기
            </Button>
            <label className="mt-4 inline-flex h-8 cursor-pointer items-center border-2 border-[#f4ee2a] bg-black px-2.5 text-sm font-bold text-white">
              상단 그림 올리기
              <input
                className="sr-only"
                type="file"
                accept="image/*"
                onChange={(event) => void onPortrait(event.target.files?.[0])}
              />
            </label>
            <p className="mt-2 text-xs leading-relaxed text-[#d6d6d6]">
              기본 그림은 목록용 작은 초상입니다. 큰 일러스트를 올리면 참고 이미지처럼 상단을 채웁니다.
            </p>
            {draft.portrait ? (
              <Button className="mt-3" type="button" variant="outline" onClick={() => update({ portrait: null })}>
                올린 그림 빼기
              </Button>
            ) : null}
          </article>

          <article className="zzz-panel py-5 pr-5 pl-7">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-medium">02 / 재료</h2>
              <label className="flex items-center gap-2 text-xs text-[#d6d6d6]">
                <input type="checkbox" checked={everything} onChange={(event) => setEverything(event.target.checked)} />
                다른 특성도 보기
              </label>
            </div>
            <p className="zzz-note">
              칸 그림은 등급을 구분하는 표식입니다. 게임 아이콘과 같지 않습니다. 칸마다 원하는 그림을 올릴 수 있습니다.
              수량은 800000, 80만, 3.3M처럼 적어도 됩니다.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button type="button" variant="outline" onClick={() => update({ slots: applyPromotion60(draft.slots) })}>진급 60</Button>
              <Button type="button" variant="outline" onClick={() => update({ slots: applySkillsMax(draft.slots) })}>스킬 만렙</Button>
              <Button type="button" variant="outline" onClick={() => update({ slots: applyExample(draft.slots) })}>예시 수량</Button>
              <Button type="button" variant="outline" onClick={() => update({ slots: clearQuantities(draft.slots) })}>수량 0</Button>
              <Button
                type="button"
                variant="outline"
                disabled={draft.slots.length >= MAX_SLOTS}
                onClick={() => update({ slots: [...draft.slots, { materialId: "dennies", qty: 0, icon: null }] })}
              >
                칸 추가
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => update({ slots: defaultSlots(element, agent.specialty) })}
              >
                칸 구성 되돌리기
              </Button>
            </div>
            <ul className="mt-4 space-y-3">
              {draft.slots.map((slot, index) => {
                const slotGroups = withCurrent(groups, slot.materialId)
                return (
                <li key={`${slot.materialId}-${index}`} className="grid gap-2 border border-[#2a2a2a] bg-black p-2 sm:grid-cols-[minmax(0,1fr)_120px_auto]">
                  <label className="block text-[11px] font-bold text-[#f4ee2a]">
                    {index + 1}번 재료
                    <select
                      className="mt-1 h-10 w-full border-2 border-[#3a3a3a] bg-black px-2 text-sm font-medium text-white"
                      value={slot.materialId}
                      aria-label={`${index + 1}번 재료`}
                      onChange={(event) => patchSlot(index, { materialId: event.target.value })}
                    >
                      {slotGroups.map((group) => (
                        <optgroup key={group.label} label={group.label}>
                          {group.items.map((item) => (
                            <option key={item.id} value={item.id}>
                              {item.name}{item.provisional ? " · 가칭" : ""}
                            </option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                  </label>
                  <QtyField qty={slot.qty} onChange={(qty) => patchSlot(index, { qty })} />
                  <div className="flex flex-wrap items-end gap-1">
                    <Button type="button" variant="outline" onClick={() => moveSlot(index, -1)} disabled={index === 0}>위</Button>
                    <Button type="button" variant="outline" onClick={() => moveSlot(index, 1)} disabled={index === draft.slots.length - 1}>아래</Button>
                    <Button type="button" variant="outline" onClick={() => update({ slots: draft.slots.filter((_, slotIndex) => slotIndex !== index) })}>삭제</Button>
                    <label className="inline-flex h-8 cursor-pointer items-center border-2 border-[#f4ee2a] bg-black px-2 text-sm font-bold text-white">
                      그림
                      <input
                        className="sr-only"
                        type="file"
                        accept="image/*"
                        onChange={(event) => void onSlotIcon(index, event.target.files?.[0])}
                      />
                    </label>
                    {slot.icon ? (
                      <Button type="button" variant="ghost" onClick={() => patchSlot(index, { icon: null })}>표식</Button>
                    ) : null}
                  </div>
                </li>
                )
              })}
            </ul>
          </article>

          <article className="zzz-panel py-5 pr-5 pl-7">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-medium">03 / 스탯과 하단</h2>
              <Button type="button" variant="outline" onClick={() => update({ stats: statsFromBase(baseStats[agent.id]) })}>
                Lv.60 기본 스탯
              </Button>
            </div>
            <p className="mb-3 text-xs leading-relaxed text-[#d6d6d6]">
              기본값은 코어 F, W-엔진 없는 Lv.60 스탯입니다. 비우면 카드에서 빠집니다.
            </p>
            <div className="grid gap-3 sm:grid-cols-3">
              {draft.stats.map((stat, index) => (
                <label key={stat.id} className="block text-[11px] font-bold tracking-wide text-[#f4ee2a]">
                  {stat.label}
                  <Input
                    className="mt-1.5"
                    value={stat.value}
                    onChange={(event) => {
                      const stats = draft.stats.map((item, itemIndex) => (
                        itemIndex === index ? { ...item, value: event.target.value } : item
                      ))
                      update({ stats })
                    }}
                  />
                </label>
              ))}
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="block text-[11px] font-bold tracking-wide text-[#f4ee2a]">
                하단 첫 줄
                <Input className="mt-1.5" value={draft.footer1} placeholder="t.me/이름" onChange={(event) => update({ footer1: event.target.value })} />
              </label>
              <label className="block text-[11px] font-bold tracking-wide text-[#f4ee2a]">
                하단 둘째 줄
                <Input className="mt-1.5" value={draft.footer2} placeholder="x.com/이름" onChange={(event) => update({ footer2: event.target.value })} />
              </label>
            </div>
            <label className="mt-4 flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={draft.showMark}
                onChange={(event) => update({ showMark: event.target.checked })}
              />
              오른쪽 위 표식
            </label>
          </article>
        </section>

        <aside className="lg:sticky lg:top-4 lg:self-start">
          <div className="zzz-panel py-5 pr-5 pl-7">
            <h2 className="mb-3 text-lg font-medium">미리보기</h2>
            <canvas
              ref={canvasRef}
              width={CARD_W}
              height={CARD_H}
              className="mx-auto h-auto w-full max-w-[380px] bg-black"
              aria-label={`${draft.name} 재료 카드 미리보기`}
            />
            <div className="mt-4 flex flex-wrap gap-2">
              <Button type="button" onClick={() => void exportPng(false)}>PNG 저장</Button>
              <Button type="button" variant="outline" onClick={() => void exportPng(true)}>이미지 복사</Button>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-[#d6d6d6]" role="status">{status}</p>
          </div>
        </aside>
      </main>
    </div>
  )
}

function QtyField({ qty, onChange }: { qty: number; onChange: (qty: number) => void }) {
  const [text, setText] = useState(String(qty))
  useEffect(() => setText(String(qty)), [qty])
  return (
    <label className="block text-[11px] font-bold text-[#f4ee2a]">
      수량
      <Input
        className="mt-1"
        value={text}
        inputMode="decimal"
        aria-label="수량"
        onChange={(event) => {
          const next = event.target.value
          setText(next)
          if (/^\d[\d,]*$/.test(next.replace(/\s/g, ""))) {
            const parsed = parseCount(next)
            if (parsed != null) onChange(parsed)
          }
        }}
        onBlur={() => {
          const parsed = parseCount(text)
          if (parsed == null) setText(String(qty))
          else {
            onChange(parsed)
            setText(String(parsed))
          }
        }}
      />
    </label>
  )
}

function withCurrent(groups: ReturnType<typeof groupChoices>, materialId: string) {
  if (groups.some((group) => group.items.some((item) => item.id === materialId))) return groups
  const current = getMaterial(materialId)
  if (!current) return groups
  return [{ label: current.group, items: [current] }, ...groups]
}

function groupChoices(items: ReturnType<typeof materialChoices>) {
  const order = ["스킬", "진급", "음기", "핵심", "경험치", "재화", "디스크", "조율"]
  return order
    .map((label) => ({ label, items: items.filter((item) => item.group === label) }))
    .filter((group) => group.items.length)
}

function PlaceSlider({
  label,
  min,
  max,
  value,
  onChange,
}: {
  label: string
  min: number
  max: number
  value: number
  onChange: (value: number) => void
}) {
  return (
    <label className="block text-[11px] font-bold tracking-wide text-[#f4ee2a]">
      {label} {value}
      <input
        className="mt-1.5 block w-full accent-[#f4ee2a]"
        type="range"
        min={min}
        max={max}
        value={value}
        aria-label={label}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  )
}

function loadImage(cache: Map<string, HTMLImageElement>, src: string) {
  const cached = cache.get(src)
  if (cached) return Promise.resolve(cached)
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new window.Image()
    image.onload = () => {
      cache.set(src, image)
      resolve(image)
    }
    image.onerror = () => reject(new Error("image"))
    image.src = src
  })
}

async function shrinkImage(file: File, max: number) {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement("canvas")
  canvas.width = Math.max(1, Math.round(bitmap.width * scale))
  canvas.height = Math.max(1, Math.round(bitmap.height * scale))
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("canvas")
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  const keepAlpha = imageHasAlpha(ctx, canvas.width, canvas.height)
  const blob = keepAlpha
    ? await canvasBlob(canvas, "image/webp", 0.92) ?? await canvasBlob(canvas, "image/png")
    : await canvasBlob(canvas, "image/jpeg", 0.86)
  if (!blob) throw new Error("blob")
  return blobToDataUrl(blob)
}

function imageHasAlpha(ctx: CanvasRenderingContext2D, width: number, height: number) {
  const { data } = ctx.getImageData(0, 0, width, height)
  for (let i = 3; i < data.length; i += 4) {
    if (data[i] !== 255) return true
  }
  return false
}

function canvasBlob(canvas: HTMLCanvasElement, type: string, quality?: number) {
  return new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality))
}

function blobToDataUrl(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error("read"))
    reader.readAsDataURL(blob)
  })
}
