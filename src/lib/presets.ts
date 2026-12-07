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
  /** 1.zon 레벨. 명령어 키트에는 없다. */
  level?: string
  /** 1.zon 승급(rank) 1~6. */
  promotion?: string
  /** 잠재력 각성 단계. 비어 있으면 1.zon의 기존 값을 유지한다. */
  awakeLevel?: string
  /** 잠재력 각성 사용. 0단계에서는 false만 된다. */
  awakeEnabled?: boolean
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
export const ZON_KIT_KEY = "zzz-studio-zon-kits-v1"

/** 1.zon 기본값. 원본 세이브가 60레벨 6승급, 시네마 6, 정제 5다. */
export function zonKit(): CharacterKit {
  return {
    talent: "6",
    weaponId: "",
    weaponLevel: "60",
    weaponRarity: "5",
    refine: "5",
    level: "60",
    promotion: "6",
    pieces: {},
  }
}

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

export function loadKits(key = KIT_KEY): Record<string, CharacterKit> {
  if (typeof window === "undefined") return {}
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as Record<string, CharacterKit>
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {}
    return parsed
  } catch {
    return {}
  }
}

export function writeKits(kits: Record<string, CharacterKit>, key = KIT_KEY) {
  window.localStorage.setItem(key, JSON.stringify(kits))
}
