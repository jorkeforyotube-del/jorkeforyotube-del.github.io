import { awakenLevels } from "@/data/awaken"
import { agents } from "@/data/agents"
import { avatarZonName, diskZonName, weaponZonName } from "@/data/zon-catalog"
import { weapons } from "@/data/weapons"
import { diskStats } from "@/lib/disks"
import type { CharacterKit } from "@/lib/presets"

/** diskStats 순서와 같은 cecilia 속성 키 */
const statKey = [
  "HP",
  "ATK",
  "DEF",
  "Percent HP",
  "Percent ATK",
  "Percent DEF",
  "PEN",
  "PEN Ratio",
  "Anomaly Mastery",
  "Anomaly Proficiency",
  "CRIT DMG",
  "CRIT Rate",
  "Energy Regen",
  "Impact",
  "Electric DMG Bonus",
  "Ether DMG Bonus",
  "Fire DMG Bonus",
  "Ice DMG Bonus",
  "Physical DMG Bonus",
  "Wind DMG Bonus",
]

export type ZonBuild = {
  text: string
  errors: string[]
  changed: string[]
}

function quote(value: string) {
  return `"${value.replaceAll("\\", "\\\\").replaceAll('"', '\\"')}"`
}

function levelBounds(rank: number) {
  const max = rank * 10
  const min = rank === 1 ? 1 : (rank - 1) * 10
  return { min, max }
}

/** 같은 칸의 1~3과 4~6은 동시에 켤 수 없다. 6은 원본 세이브와 같이 4~6만 켠다. */
export function mindscapeTab(unlocked: number) {
  const tab = [false, false, false, false, false, false]
  if (unlocked <= 3) {
    for (let index = 0; index < unlocked; index += 1) tab[index] = true
  } else {
    for (let index = 0; index < unlocked - 3; index += 1) tab[index + 3] = true
  }
  return tab
}

function replaceValue(source: string, field: string, next: string) {
  const token = `.${field} = `
  const at = source.indexOf(token)
  if (at < 0) return source
  const valueAt = at + token.length
  let end = valueAt
  if (source.startsWith(".{", valueAt)) {
    let depth = 0
    for (let index = valueAt; index < source.length; index += 1) {
      const char = source[index]
      if (char === "{") depth += 1
      if (char === "}") {
        depth -= 1
        if (depth === 0) {
          end = index + 1
          break
        }
      }
    }
  } else {
    end = source.indexOf(",", valueAt)
  }
  if (source[end] === ",") end += 1
  return source.slice(0, at) + `.${field} = ${next},` + source.slice(end)
}

function equipmentValue(kit: CharacterKit, who: string, errors: string[]) {
  const slots = ["1", "2", "3", "4", "5", "6"].map((slot) => {
    const piece = kit.pieces[slot]
    if (!piece) return `                .@"${slot}" = null,`
    const name = diskZonName[`${piece.setId}:${slot}`]
    if (!name) {
      errors.push(`${who} ${slot}번 디스크 세트 ${piece.setId}의 영어 이름이 없습니다.`)
      return `                .@"${slot}" = null,`
    }
    const main = diskStats[piece.mainIndex]
    if (!main?.main || !main.slots.includes(Number(slot))) {
      errors.push(`${who} ${slot}번 주옵션을 이 칸에서 고를 수 없습니다.`)
    }
    const seen = new Set<string>()
    const subs = piece.subs.map((sub, index) => {
      if (sub.index < 0) return `                        .@"${index + 1}" = null,`
      const stat = diskStats[sub.index]
      if (!stat?.sub) {
        errors.push(`${who} ${slot}번 부옵션 ${index + 1}을 다시 선택하세요.`)
        return `                        .@"${index + 1}" = null,`
      }
      if (seen.has(stat.id)) errors.push(`${who} ${slot}번 부옵션이 중복됩니다.`)
      seen.add(stat.id)
      if (!/^\d+$/.test(sub.adds) || Number(sub.adds) > 5) {
        errors.push(`${who} ${slot}번 부옵션 강화 횟수는 0~5입니다.`)
      }
      return `                        .@"${index + 1}" = .{ .key = ${quote(statKey[sub.index])}, .@"+" = ${Number(sub.adds) || 0} },`
    })
    return [
      `                .@"${slot}" = .{`,
      `                    .id = .{ .name = ${quote(name)}, .rarity = .s },`,
      `                    .main_property = .{ .key = ${quote(statKey[piece.mainIndex] ?? "")} },`,
      "                    .sub_properties = .{",
      ...subs,
      "                    },",
      "                },",
    ].join("\n")
  })
  return [".{", ...slots, "            }"].join("\n")
}

function patchAvatar(block: string, kit: CharacterKit, who: string, avatarId: number, errors: string[]) {
  const level = Number(kit.level ?? "60")
  const rank = Number(kit.promotion ?? "6")
  const unlocked = Number(kit.talent)
  if (!Number.isInteger(rank) || rank < 1 || rank > 6) {
    errors.push(`${who} 승급은 1~6입니다.`)
  } else {
    const bounds = levelBounds(rank)
    if (!Number.isInteger(level) || level < bounds.min || level > bounds.max) {
      errors.push(`${who} ${rank}승급 레벨은 ${bounds.min}~${bounds.max}입니다.`)
    }
  }
  if (!Number.isInteger(unlocked) || unlocked < 0 || unlocked > 6) {
    errors.push(`${who} 돌파는 0~6입니다.`)
  }

  let weaponName: string | null = null
  let weaponValue = "null"
  if (kit.weaponId.trim()) {
    weaponName = weaponZonName[Number(kit.weaponId)] ?? ""
    const label = weapons.find((item) => String(item.id) === kit.weaponId)?.name ?? kit.weaponId
    if (!weaponName) errors.push(`${who} W-엔진 ${label}의 영어 이름이 없습니다.`)
    const refine = Number(kit.refine)
    if (!Number.isInteger(refine) || refine < 1 || refine > 5) {
      errors.push(`${who} 정제는 1~5입니다.`)
    }
    weaponValue = `.{ .name = ${quote(weaponName)}, .refine = ${refine || 1} }`
  }

  const tab = mindscapeTab(Number.isInteger(unlocked) ? unlocked : 0)
    .map((on) => `                ${on},`)
    .join("\n")

  let next = block
  next = replaceValue(next, "level", String(level))
  next = replaceValue(next, "rank", String(rank))
  next = replaceValue(next, "unlocked_mindscape", String(unlocked))
  next = replaceValue(next, "mindscape_tab_state", `.{
${tab}
            }`)
  next = replaceValue(next, "weapon", weaponValue)
  next = replaceValue(next, "equipment", equipmentValue(kit, who, errors))
  const awakeSteps = awakenLevels[avatarId]
  if (awakeSteps && kit.awakeLevel != null) {
    const awakeLevel = Number(kit.awakeLevel)
    const awakeOn = Boolean(kit.awakeEnabled) && awakeLevel > 0
    if (!Number.isInteger(awakeLevel) || (awakeLevel !== 0 && !awakeSteps.includes(awakeLevel))) {
      errors.push(`${who} 잠재력 각성은 0 또는 ${awakeSteps.join(", ")}단계입니다.`)
    } else if (kit.awakeEnabled && awakeLevel === 0) {
      errors.push(`${who} 잠재력 각성을 켜려면 1단계 이상이어야 합니다.`)
    } else {
      next = replaceValue(next, "awake", `.{ .level = ${awakeLevel}, .enabled = ${awakeOn} }`)
    }
  }
  return { block: next, weaponName }
}

function dropUndressed(section: string, names: string[]) {
  let next = section
  names.forEach((name) => {
    const line = new RegExp(`\\n        \\.\\{ \\.name = ${quote(name).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}, \\.refine = \\d+ \\},`)
    next = next.replace(line, "")
  })
  return next
}

export function buildPlayerZon(source: string, kits: Record<string, CharacterKit>): ZonBuild {
  const errors: string[] = []
  const avatarsAt = source.indexOf("    .avatars = .{")
  const weaponsAt = source.indexOf("    .weapons_undressed = .{")
  const equipAt = source.indexOf("    .equipment_undressed = .{")
  if (avatarsAt < 0 || weaponsAt < 0 || equipAt < 0) {
    return { text: source, errors: ["1.zon에서 avatars, weapons_undressed, equipment_undressed를 찾지 못했습니다."], changed: [] }
  }

  const idByName = new Map<string, string>()
  agents.forEach((agent) => {
    const name = avatarZonName[agent.id]
    if (name) idByName.set(name, String(agent.id))
  })

  const avatarSection = source.slice(avatarsAt, weaponsAt)
  const pieces = avatarSection.split("\n        .{\n")
  const equipped: string[] = []
  const changed: string[] = []
  const rebuilt = pieces.map((piece, index) => {
    if (index === 0) return piece
    const name = piece.match(/\.name = "((?:\\.|[^"\\])*)"/)?.[1]?.replaceAll('\\"', '"').replaceAll("\\\\", "\\")
    const id = name ? idByName.get(name) : undefined
    const kit = id ? kits[id] : undefined
    if (!name || !kit) return piece
    const who = agents.find((agent) => String(agent.id) === id)?.name ?? name
    const patched = patchAvatar(piece, kit, who, Number(id), errors)
    if (patched.weaponName) equipped.push(patched.weaponName)
    changed.push(who)
    return patched.block
  })

  const weapons = dropUndressed(source.slice(weaponsAt, equipAt), equipped)
  const text = source.slice(0, avatarsAt) + rebuilt.join("\n        .{\n") + weapons + source.slice(equipAt)
  return { text, errors, changed }
}
