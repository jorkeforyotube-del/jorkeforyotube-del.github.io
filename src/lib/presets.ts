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

const KEY = "zzz-studio-presets-v1"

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
