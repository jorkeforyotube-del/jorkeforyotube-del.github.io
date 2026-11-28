export type DiskPiece = {
  setId: string
  level: string
  star: string
  mainIndex: number
  subs: { index: number; adds: string }[]
}

export type DiskPreset = {
  id: string
  name: string
  characterId: number
  pieces: Record<string, DiskPiece>
  savedAt: number
}

/** 한 캐릭터에게 실제로 넣어 둔 돌파, W-엔진, 디스크. */
export type CharacterKit = {
  talent: string
  weaponId: string
  weaponLevel: string
  weaponRarity: string
  refine: string
  pieces: Record<string, DiskPiece>
}

export function emptyKit(): CharacterKit {
  return {
    talent: "0",
    weaponId: "",
    weaponLevel: "60",
    weaponRarity: "5",
    refine: "1",
    pieces: {},
  }
}

export function blankPiece(): DiskPiece {
  return {
    setId: "341",
    level: "15",
    star: "5",
    mainIndex: 0,
    subs: [
      { index: -1, adds: "0" },
      { index: -1, adds: "0" },
      { index: -1, adds: "0" },
      { index: -1, adds: "0" },
    ],
  }
}

const KEY = "zzz-studio-presets-v1"
const KIT_KEY = "zzz-studio-kits-v1"

export function loadPresets(): DiskPreset[] {
  if (typeof window === "undefined") return []
  try {
    const raw = window.localStorage.getItem(KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as DiskPreset[]
    if (!Array.isArray(parsed)) return []
    return parsed.filter((item) => item && typeof item.id === "string" && typeof item.characterId === "number")
  } catch {
    return []
  }
}

export function writePresets(presets: DiskPreset[]) {
  window.localStorage.setItem(KEY, JSON.stringify(presets))
}

export function loadKits(): Record<string, CharacterKit> {
  if (typeof window === "undefined") return {}
  try {
    const raw = window.localStorage.getItem(KIT_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as Record<string, CharacterKit>
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {}
    return parsed
  } catch {
    return {}
  }
}

export function writeKits(kits: Record<string, CharacterKit>) {
  window.localStorage.setItem(KIT_KEY, JSON.stringify(kits))
}
