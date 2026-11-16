/** 재료 카드에 올리는 이름·수량·배치. 그림 복제 없이 등급 표식만 고른다. */

export const CARD_W = 1080
export const CARD_H = 1680
export const MAX_SLOTS = 16
export const MAX_QTY = 999_999_999

export type ImagePlace = {
  x: number
  y: number
  scale: number
}

export const defaultPlace = (): ImagePlace => ({ x: 0, y: 0, scale: 1 })

export function clampImagePlace(place: Partial<ImagePlace> | undefined): ImagePlace {
  return {
    x: clampAxis(place?.x, -500, 500, 0),
    y: clampAxis(place?.y, -400, 400, 0),
    scale: clampAxis(place?.scale, 0.4, 2.4, 1),
  }
}

function clampAxis(value: number | undefined, min: number, max: number, fallback: number) {
  const number = Number(value)
  if (!Number.isFinite(number)) return fallback
  return Math.min(max, Math.max(min, Math.round(number * 100) / 100))
}

const GENERIC_FAMILIES = new Set(["sans-serif", "serif", "monospace", "cursive", "fantasy", "system-ui"])

/** 캔버스는 글꼴 스택의 첫 글꼴에 없는 한글을 빠뜨리므로, 한국어 글꼴을 뒤에 붙인다. */
export function canvasFontStack(cssValue: string, fallbacks: string[]) {
  const first = cssValue.split(",")[0]?.trim().replace(/^["']|["']$/g, "") ?? ""
  const names = [first, ...fallbacks].map((name) => name.trim()).filter(Boolean)
  const unique = [...new Set(names)]
  return unique.map((name) => (GENERIC_FAMILIES.has(name) ? name : `"${name.replaceAll('"', "")}"`)).join(", ")
}

export type Rarity = "green" | "blue" | "purple" | "violet" | "gold" | "red" | "bronze"

export type IconKind =
  | "shard"
  | "helix"
  | "core"
  | "horns"
  | "badge"
  | "plating"
  | "blade"
  | "crest"
  | "book"
  | "tome"
  | "cards"
  | "ticket"
  | "orb"
  | "battery"
  | "disc"
  | "board"

export type Material = {
  id: string
  name: string
  group: string
  icon: IconKind
  rarity: Rarity
  /** 텍스트맵에서 확인하지 못한 이름 */
  provisional?: boolean
}

export type CardSlot = {
  materialId: string
  qty: number
  icon: string | null
}

export type StatKind = "hp" | "atk" | "def" | "impact" | "cr" | "cd" | "am" | "ap" | "er"

export type StatChip = {
  id: string
  kind: StatKind
  label: string
  value: string
}

export type FrameBox = {
  x: number
  y: number
  size: number
  labelY: number
}

const CHIP_STEM: Record<string, string> = {
  물리: "물리",
  불: "화상",
  얼음: "빙결",
  전기: "전기충격",
  에테르: "에테르",
  바람: "풍식",
  루멘: "루멘",
}

const CHIP_TIER = {
  basic: { prefix: "기본", rarity: "green" as const, icon: "shard" as const },
  adv: { prefix: "심화", rarity: "purple" as const, icon: "helix" as const },
  spec: { prefix: "특화", rarity: "violet" as const, icon: "core" as const },
}

/** 3단계 휘장 고유 이름. 초급·고급은 「초급 {특성} 휘장」. */
const BADGE_TOP: Record<string, string> = {
  강공: "선구자 휘장",
  격파: "파괴자 휘장",
  이상: "지배자 휘장",
  지원: "통솔자 휘장",
  방어: "수호자 휘장",
  명파: "판결자 휘장",
  단조: "집봉자 휘장",
}

const SHARED: Material[] = [
  { id: "log:1", name: "수습 조사원 기록", group: "경험치", icon: "book", rarity: "bronze" },
  { id: "log:2", name: "정규 조사원 기록", group: "경험치", icon: "tome", rarity: "blue" },
  { id: "log:3", name: "선임 조사원 기록", group: "경험치", icon: "tome", rarity: "purple" },
  { id: "dennies", name: "데니", group: "재화", icon: "cards", rarity: "blue" },
  { id: "hamster", name: "「햄스터 우리」 접근기", group: "스킬", icon: "ticket", rarity: "gold" },
  { id: "ehn", name: "위조된 이핵", group: "핵심", icon: "horns", rarity: "red" },
  { id: "engine:1", name: "W-엔진 배터리", group: "음기", icon: "battery", rarity: "green" },
  { id: "engine:2", name: "변조 W-엔진 전원", group: "음기", icon: "battery", rarity: "blue" },
  { id: "engine:3", name: "W-엔진 에너지 모듈", group: "음기", icon: "orb", rarity: "gold" },
  { id: "plating:1", name: "플라스틱 도금제", group: "디스크", icon: "disc", rarity: "bronze" },
  { id: "plating:2", name: "크리스털 도금제", group: "디스크", icon: "disc", rarity: "blue" },
  { id: "plating:3", name: "에테르 도금제", group: "디스크", icon: "disc", rarity: "purple" },
  { id: "board:1", name: "음질 강화 메인보드", group: "조율", icon: "board", rarity: "green" },
  { id: "board:2", name: "노이즈 캔슬링 메인보드", group: "조율", icon: "board", rarity: "blue" },
  { id: "board:3", name: "하이파이 메인보드", group: "조율", icon: "board", rarity: "gold" },
  { id: "tuner", name: "조율 튜너", group: "조율", icon: "disc", rarity: "purple" },
  { id: "resonator", name: "공진 코어 장치", group: "조율", icon: "orb", rarity: "gold" },
]

export function chipId(element: string, tier: keyof typeof CHIP_TIER) {
  return `chip:${element}:${tier}`
}

export function badgeId(specialty: string, tier: 1 | 2 | 3) {
  return `badge:${specialty}:${tier}`
}

export function partId(specialty: string, tier: 1 | 2 | 3) {
  return `part:${specialty}:${tier}`
}

export function getMaterial(id: string): Material | null {
  const chip = id.match(/^chip:([^:]+):(basic|adv|spec)$/)
  if (chip) {
    const element = chip[1]
    const tier = CHIP_TIER[chip[2] as keyof typeof CHIP_TIER]
    const stem = CHIP_STEM[element]
    return {
      id,
      name: `${tier.prefix} ${stem ?? element} 칩`,
      group: "스킬",
      icon: tier.icon,
      rarity: tier.rarity,
      provisional: stem == null,
    }
  }
  const badge = id.match(/^badge:([^:]+):([123])$/)
  if (badge) {
    const specialty = badge[1]
    const tier = Number(badge[2]) as 1 | 2 | 3
    const known = BADGE_TOP[specialty]
    const name = tier === 1
      ? `초급 ${specialty} 휘장`
      : tier === 2
        ? `고급 ${specialty} 휘장`
        : known ?? `${specialty} 상급 휘장`
    const rarity: Rarity = tier === 1 ? "green" : tier === 2 ? "blue" : "gold"
    return {
      id,
      name,
      group: "진급",
      icon: "badge",
      rarity,
      provisional: tier === 3 && known == null,
    }
  }
  const part = id.match(/^part:([^:]+):([123])$/)
  if (part) {
    const specialty = part[1]
    const tier = Number(part[2]) as 1 | 2 | 3
    const name = tier === 1
      ? `${specialty} 부품`
      : tier === 2
        ? `강화형 ${specialty} 부품`
        : `특화형 ${specialty} 부품`
    const rarity: Rarity = tier === 1 ? "green" : tier === 2 ? "blue" : "purple"
    const icon: IconKind = tier === 1 ? "plating" : tier === 2 ? "blade" : "crest"
    return { id, name, group: "음기", icon, rarity }
  }
  return SHARED.find((item) => item.id === id) ?? null
}

export function defaultSlots(element: string, specialty: string): CardSlot[] {
  const ids = [
    chipId(element, "basic"),
    chipId(element, "adv"),
    chipId(element, "spec"),
    "hamster",
    badgeId(specialty, 1),
    badgeId(specialty, 2),
    badgeId(specialty, 3),
    "ehn",
    "log:1",
    "log:2",
    "log:3",
    "dennies",
  ]
  return ids.map((materialId) => ({ materialId, qty: 0, icon: null }))
}

export function retargetSlots(slots: CardSlot[], element: string, specialty: string): CardSlot[] {
  return slots.map((slot) => {
    const chip = slot.materialId.match(/^chip:[^:]+:(basic|adv|spec)$/)
    if (chip) return { ...slot, materialId: chipId(element, chip[1] as keyof typeof CHIP_TIER) }
    const badge = slot.materialId.match(/^badge:[^:]+:([123])$/)
    if (badge) return { ...slot, materialId: badgeId(specialty, Number(badge[1]) as 1 | 2 | 3) }
    const part = slot.materialId.match(/^part:[^:]+:([123])$/)
    if (part) return { ...slot, materialId: partId(specialty, Number(part[1]) as 1 | 2 | 3) }
    return slot
  })
}

export const EXAMPLE_COUNTS = [48, 61, 43, 65, 12, 53, 101, 12, 6, 289, 6, 3_300_000]

export function applyExample(slots: CardSlot[]): CardSlot[] {
  return slots.map((slot, index) => (
    index < EXAMPLE_COUNTS.length ? { ...slot, qty: EXAMPLE_COUNTS[index] } : slot
  ))
}

export function clearQuantities(slots: CardSlot[]): CardSlot[] {
  return slots.map((slot) => ({ ...slot, qty: 0 }))
}

/** 60레벨 진급에 흔히 적는 수량. 칸에 해당 재료가 있을 때만 채운다. */
export function applyPromotion60(slots: CardSlot[]): CardSlot[] {
  return slots.map((slot) => {
    if (/^badge:[^:]+:1$/.test(slot.materialId)) return { ...slot, qty: 4 }
    if (/^badge:[^:]+:2$/.test(slot.materialId)) return { ...slot, qty: 32 }
    if (/^badge:[^:]+:3$/.test(slot.materialId)) return { ...slot, qty: 30 }
    if (slot.materialId === "log:3") return { ...slot, qty: 300 }
    if (slot.materialId === "dennies") return { ...slot, qty: 800_000 }
    return slot
  })
}

/** 일반 스킬 5종을 12까지 올릴 때 칩·접근기 수량. */
export function applySkillsMax(slots: CardSlot[]): CardSlot[] {
  return slots.map((slot) => {
    if (slot.materialId.endsWith(":basic") && slot.materialId.startsWith("chip:")) return { ...slot, qty: 25 }
    if (slot.materialId.endsWith(":adv") && slot.materialId.startsWith("chip:")) return { ...slot, qty: 75 }
    if (slot.materialId.endsWith(":spec") && slot.materialId.startsWith("chip:")) return { ...slot, qty: 250 }
    if (slot.materialId === "hamster") return { ...slot, qty: 5 }
    return slot
  })
}

export function formatCount(value: number): string {
  if (!Number.isFinite(value)) return "0"
  const rounded = Math.max(0, Math.min(MAX_QTY, Math.round(value)))
  if (rounded < 1_000_000) return String(rounded)
  const millions = rounded / 1_000_000
  const text = millions >= 100
    ? String(Math.round(millions))
    : trimOneDecimal(millions)
  return `${text}M`
}

function trimOneDecimal(value: number) {
  const rounded = Math.round(value * 10) / 10
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1)
}

export function parseCount(text: string): number | null {
  const compact = text.trim().replace(/,/g, "").replace(/\s/g, "")
  if (!compact) return 0
  const man = compact.match(/^(\d+(?:\.\d+)?)만$/)
  if (man) return clampQty(Number(man[1]) * 10_000)
  const million = compact.match(/^(\d+(?:\.\d+)?)[mM]$/)
  if (million) return clampQty(Number(million[1]) * 1_000_000)
  const thousand = compact.match(/^(\d+(?:\.\d+)?)[kK]$/)
  if (thousand) return clampQty(Number(thousand[1]) * 1_000)
  if (!/^\d+(\.\d+)?$/.test(compact)) return null
  return clampQty(Number(compact))
}

function clampQty(value: number) {
  if (!Number.isFinite(value)) return null
  return Math.max(0, Math.min(MAX_QTY, Math.round(value)))
}

export function frameLayout(count: number): FrameBox[] {
  const cols = 4
  const n = Math.max(0, Math.min(MAX_SLOTS, Math.floor(count)))
  if (!n) return []
  const rows = Math.ceil(n / cols)
  const marginTop = 900
  const marginBottom = 1510
  const labelH = 36
  const gapY = 14
  const gapX = 26
  const avail = marginBottom - marginTop
  const size = Math.min(176, Math.floor((avail - rows * labelH - (rows - 1) * gapY) / rows))
  const boxes: FrameBox[] = []
  for (let index = 0; index < n; index += 1) {
    const row = Math.floor(index / cols)
    const col = index % cols
    const inRow = Math.min(cols, n - row * cols)
    const rowW = inRow * size + (inRow - 1) * gapX
    const startX = Math.round((CARD_W - rowW) / 2)
    const x = startX + col * (size + gapX)
    const y = marginTop + row * (size + labelH + gapY)
    boxes.push({ x, y, size, labelY: y + size + 28 })
  }
  return boxes
}

export type ElementTheme = {
  glow: string
  accent: string
  deep: string
}

export function elementTheme(element: string): ElementTheme {
  const themes: Record<string, ElementTheme> = {
    얼음: { glow: "rgba(120,220,255,0.55)", accent: "#8be7ff", deep: "#10283c" },
    불: { glow: "rgba(255,110,50,0.5)", accent: "#ff7a45", deep: "#3a140c" },
    전기: { glow: "rgba(176,120,255,0.55)", accent: "#d0b0ff", deep: "#24143f" },
    물리: { glow: "rgba(255,196,70,0.42)", accent: "#ffd56a", deep: "#2a220c" },
    에테르: { glow: "rgba(255,80,150,0.48)", accent: "#ff7eb3", deep: "#35101f" },
    바람: { glow: "rgba(70,220,160,0.45)", accent: "#5ee0a8", deep: "#0e2e24" },
    루멘: { glow: "rgba(255,226,140,0.5)", accent: "#ffe28a", deep: "#33280c" },
    "창세 화염": { glow: "rgba(255,120,60,0.55)", accent: "#ffb088", deep: "#3a120c" },
    서슬: { glow: "rgba(190,220,255,0.45)", accent: "#d5e6ff", deep: "#1a2438" },
    현묵: { glow: "rgba(140,110,255,0.48)", accent: "#c2b0ff", deep: "#1c1438" },
  }
  return themes[element] ?? { glow: "rgba(244,238,42,0.35)", accent: "#f4ee2a", deep: "#1a1a10" }
}

export function formatStatNumber(value: number, digits = 0) {
  if (!Number.isFinite(value)) return "—"
  if (digits === 0) return String(Math.round(value))
  return String(Number(value.toFixed(digits)))
}

type BaseLike = {
  hp: number
  atk: number
  def: number
  impact: number
  cr: number
  cd: number
  am: number
  ap: number
  er: number
}

export function statsFromBase(base: BaseLike | undefined): StatChip[] {
  const blank = "—"
  return [
    { id: "hp", kind: "hp", label: "HP", value: base ? formatStatNumber(base.hp) : blank },
    { id: "atk", kind: "atk", label: "공격력", value: base ? formatStatNumber(base.atk) : blank },
    { id: "def", kind: "def", label: "방어력", value: base ? formatStatNumber(base.def) : blank },
    { id: "impact", kind: "impact", label: "충격력", value: base ? formatStatNumber(base.impact) : blank },
    { id: "cr", kind: "cr", label: "치명타", value: base ? `${formatStatNumber(base.cr, 1)}%` : blank },
    { id: "cd", kind: "cd", label: "치명피해", value: base ? `${formatStatNumber(base.cd, 1)}%` : blank },
    { id: "am", kind: "am", label: "이상 장악", value: base ? formatStatNumber(base.am) : blank },
    { id: "ap", kind: "ap", label: "이상 마스터리", value: base ? formatStatNumber(base.ap) : blank },
    { id: "er", kind: "er", label: "에너지", value: base ? formatStatNumber(base.er, 2) : blank },
  ]
}

export function materialChoices(element: string, specialty: string, everything: boolean): Material[] {
  const elements = everything
    ? Object.keys(CHIP_STEM)
    : [element]
  const specialties = everything
    ? Object.keys(BADGE_TOP)
    : [specialty]
  const chips = elements.flatMap((item) => (
    (["basic", "adv", "spec"] as const).map((tier) => getMaterial(chipId(item, tier))!)
  ))
  const badges = specialties.flatMap((item) => (
    ([1, 2, 3] as const).map((tier) => getMaterial(badgeId(item, tier))!)
  ))
  const parts = specialties.flatMap((item) => (
    ([1, 2, 3] as const).map((tier) => getMaterial(partId(item, tier))!)
  ))
  const extra: Material[] = []
  if (!everything && !CHIP_STEM[element]) {
    extra.push(...(["basic", "adv", "spec"] as const).map((tier) => getMaterial(chipId(element, tier))!))
  }
  if (!everything && !BADGE_TOP[specialty]) {
    extra.push(...([1, 2, 3] as const).map((tier) => getMaterial(badgeId(specialty, tier))!))
    extra.push(...([1, 2, 3] as const).map((tier) => getMaterial(partId(specialty, tier))!))
  }
  return [...chips, ...badges, ...parts, ...extra, ...SHARED]
}
