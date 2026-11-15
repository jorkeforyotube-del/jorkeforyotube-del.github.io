import { baseStats, type BaseStat } from "../data/base-stats"
import { diskSets, diskStats, percentMainIndexes, percentSubIndexes } from "./disks"
import type { DiskPiece } from "./presets"

export type Bonus = {
  hp: number
  hpPct: number
  atk: number
  atkPct: number
  def: number
  defPct: number
  impact: number
  impactPct: number
  cr: number
  cd: number
  am: number
  amPct: number
  ap: number
  er: number
  penPct: number
  dmg: Record<string, number>
}

export type FinalStats = {
  hp: number
  atk: number
  def: number
  impact: number
  cr: number
  cd: number
  am: number
  ap: number
  er: number
  penPct: number
  dmg: Record<string, number>
}

export type StatRow = {
  label: string
  base: string
  equipped: string
  delta: string
}

const empty = (): Bonus => ({
  hp: 0, hpPct: 0, atk: 0, atkPct: 0, def: 0, defPct: 0,
  impact: 0, impactPct: 0, cr: 0, cd: 0, am: 0, amPct: 0,
  ap: 0, er: 0, penPct: 0, dmg: {},
})

function addNum(bonus: Bonus, key: Exclude<keyof Bonus, "dmg">, value: number) {
  bonus[key] += value
}

/** 2세트 문구 가운데 스테이터스 창에 더해지는 것만 숫자로 바꾼다. */
export function twoPieceBonus(text: string): { bonus: Bonus; skip: string | null } {
  const bonus = empty()
  const rules: [RegExp, Exclude<keyof Bonus, "dmg">, number][] = [
    [/에너지 자동 회복\+(\d+(?:\.\d+)?)%/, "er", 0.01],
    [/에너지 회복\+(\d+(?:\.\d+)?)%/, "er", 0.01],
    [/치명타 확률\+(\d+(?:\.\d+)?)%/, "cr", 1],
    [/치명타 피해\+(\d+(?:\.\d+)?)%/, "cd", 1],
    [/이상 마스터리\+(\d+(?:\.\d+)?)pt/, "ap", 1],
    [/이상 장악력\+(\d+(?:\.\d+)?)%/, "amPct", 1],
    [/충격력\+(\d+(?:\.\d+)?)%/, "impactPct", 1],
    [/관통률\+(\d+(?:\.\d+)?)%/, "penPct", 1],
    [/방어력\+(\d+(?:\.\d+)?)%/, "defPct", 1],
    [/공격력\+(\d+(?:\.\d+)?)%/, "atkPct", 1],
    [/HP\+(\d+(?:\.\d+)?)%/, "hpPct", 1],
  ]
  for (const [pattern, key, scale] of rules) {
    const match = text.match(pattern)
    if (!match) continue
    addNum(bonus, key, Number(match[1]) * scale)
    return { bonus, skip: null }
  }
  const element = text.match(/(전기|에테르|얼음|불|물리|바람)(?: 속성)? 피해\+(\d+(?:\.\d+)?)%/)
  if (element) {
    bonus.dmg[element[1]] = Number(element[2])
    return { bonus, skip: null }
  }
  return { bonus, skip: text }
}

export function collectSetBonus(counts: Map<number, number>) {
  const bonus = empty()
  const notes: string[] = []
  for (const [id, count] of counts) {
    if (count < 2) continue
    const set = diskSets.find((item) => item.id === id)
    if (!set) continue
    const two = twoPieceBonus(set.twoPiece)
    merge(bonus, two.bonus)
    if (two.skip) notes.push(`${set.name} 2세트는 피해·실드·그로기 쪽이라 숫자에서 뺐습니다.`)
    if (count >= 4 && id === 343) {
      bonus.cr += 12
      notes.push("랭크 스텔레 4세트의 치명타 확률 12%는 상시라 합산했습니다.")
    } else if (count >= 4) {
      notes.push(`${set.name} 4세트는 조건이 있어 합산하지 않았습니다.`)
    }
  }
  return { bonus, notes }
}

function merge(target: Bonus, extra: Bonus) {
  ;(Object.keys(empty()) as (keyof Bonus)[]).forEach((key) => {
    if (key === "dmg") {
      for (const [element, value] of Object.entries(extra.dmg)) {
        target.dmg[element] = (target.dmg[element] ?? 0) + value
      }
      return
    }
    target[key] += extra[key]
  })
}

function mainValue(index: number, level: number) {
  const base = diskStats[index]?.main
  if (base == null) return null
  const raw = base * (1 + level / 5)
  const percent = !percentMainIndexes.has(index)
  return { percent, value: percent ? raw / 100 : raw }
}

function subValue(index: number, adds: number) {
  const base = diskStats[index]?.sub
  if (base == null || index < 0) return null
  const total = base * (adds + 1)
  const percent = percentSubIndexes.has(index)
  return { percent, value: percent ? total / 100 : total, name: diskStats[index].name }
}

function applyNamed(bonus: Bonus, name: string, value: number, percent: boolean) {
  const table: Record<string, [Exclude<keyof Bonus, "dmg">, Exclude<keyof Bonus, "dmg">]> = {
    HP: ["hp", "hpPct"],
    ATK: ["atk", "atkPct"],
    DEF: ["def", "defPct"],
    "HP%": ["hpPct", "hpPct"],
    "ATK%": ["atkPct", "atkPct"],
    "DEF%": ["defPct", "defPct"],
    "관통 수치 (PEN)": ["ap", "ap"],
    "관통률 (PEN%)": ["penPct", "penPct"],
    "이상 장악 (AM)": ["amPct", "amPct"],
    "이상 마스터리 (AP)": ["ap", "ap"],
    "치명타 피해 (CDMG)": ["cd", "cd"],
    "치명타 확률 (CR)": ["cr", "cr"],
    "에너지 회복 (ER)": ["er", "er"],
    "충격력 (Impact)": ["impactPct", "impactPct"],
  }
  if (name.endsWith("피해")) {
    const element = name.replace(" 피해", "")
    const key = element === "화염" ? "불" : element
    bonus.dmg[key] = (bonus.dmg[key] ?? 0) + value
    return
  }
  const pair = table[name]
  if (!pair) return
  if (name === "에너지 회복 (ER)") {
    bonus.er += value / 100
    return
  }
  if (name === "관통 수치 (PEN)") return
  const key = percent ? pair[1] : pair[0]
  bonus[key] += value
}

export function pieceBonus(piece: DiskPiece): Bonus {
  const bonus = empty()
  const level = Number(piece.level) || 0
  const main = mainValue(piece.mainIndex, level)
  if (main) applyNamed(bonus, diskStats[piece.mainIndex].name, main.value, main.percent)
  piece.subs.forEach((sub) => {
    const adds = Number(sub.adds) || 0
    const rolled = subValue(sub.index, adds)
    if (!rolled) return
    applyNamed(bonus, rolled.name, rolled.value, rolled.percent)
  })
  return bonus
}

export function finalizeStats(base: BaseStat, disk: Bonus): FinalStats {
  const pct = (core: number, extra: number) => 1 + (core + extra) / 100
  const dmg: Record<string, number> = {}
  for (const [element, value] of Object.entries(disk.dmg)) dmg[element] = value
  return {
    hp: Math.floor(base.hp * pct(base.hpPct, disk.hpPct) + disk.hp),
    atk: Math.floor(base.atk * pct(base.atkPct, disk.atkPct) + disk.atk),
    def: Math.floor(base.def * pct(0, disk.defPct) + disk.def),
    impact: (base.impact + disk.impact) * pct(0, disk.impactPct),
    cr: base.cr + disk.cr,
    cd: base.cd + disk.cd,
    am: base.am * pct(0, disk.amPct),
    ap: base.ap + disk.ap,
    er: base.er + disk.er,
    penPct: base.penPct + disk.penPct,
    dmg,
  }
}

function countsOf(pieces: Record<string, DiskPiece>) {
  const counts = new Map<number, number>()
  Object.values(pieces).forEach((piece) => {
    const id = Number(piece.setId)
    if (!id) return
    counts.set(id, (counts.get(id) ?? 0) + 1)
  })
  return counts
}

export function combinedBonus(pieces: Record<string, DiskPiece>) {
  const bonus = empty()
  Object.values(pieces).forEach((piece) => merge(bonus, pieceBonus(piece)))
  const set = collectSetBonus(countsOf(pieces))
  merge(bonus, set.bonus)
  return { bonus, notes: set.notes }
}

function num(value: number, digits: number) {
  if (digits === 0) return String(Math.trunc(value))
  return String(Number(value.toFixed(digits)))
}

function row(label: string, base: number, equipped: number, digits: number, suffix = ""): StatRow {
  const delta = equipped - base
  const sign = delta > 0 ? "+" : ""
  return {
    label,
    base: `${num(base, digits)}${suffix}`,
    equipped: `${num(equipped, digits)}${suffix}`,
    delta: `${sign}${num(delta, digits)}${suffix}`,
  }
}

export function statSheet(characterId: number, pieces: Record<string, DiskPiece>) {
  const base = baseStats[characterId]
  if (!base) {
    return {
      rows: [] as StatRow[],
      notes: ["이 캐릭터의 Lv.60 기본 스탯은 공개 테이블에 아직 없습니다."],
    }
  }
  const { bonus, notes } = combinedBonus(pieces)
  const bare = finalizeStats(base, empty())
  const worn = finalizeStats(base, bonus)
  const rows: StatRow[] = [
    row("HP", bare.hp, worn.hp, 0),
    row("공격력", bare.atk, worn.atk, 0),
    row("방어력", bare.def, worn.def, 0),
    row("충격력", bare.impact, worn.impact, 1),
    row("치명타 확률", bare.cr, worn.cr, 1, "%"),
    row("치명타 피해", bare.cd, worn.cd, 1, "%"),
    row("이상 마스터리", bare.ap, worn.ap, 0),
    row("이상 장악", bare.am, worn.am, 1),
    row("관통률", bare.penPct, worn.penPct, 1, "%"),
    row("에너지 회복", bare.er, worn.er, 2),
  ]
  for (const element of Object.keys(worn.dmg)) {
    rows.push(row(`${element} 피해`, 0, worn.dmg[element], 1, "%"))
  }
  notes.unshift("기본은 Lv.60 최대 돌파와 코어 F입니다. W-엔진 공격력은 들어 있지 않습니다.")
  return { rows, notes }
}
