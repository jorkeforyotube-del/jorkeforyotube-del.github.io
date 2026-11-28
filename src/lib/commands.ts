import { diskStats, type DiskStat } from "./disks"
import type { DiskPiece } from "./presets"

export const prefixes = ["zig build ctl --", "ctl --"] as const

export type CommandResult = {
  command: string
  errors: string[]
  warnings: string[]
  summary: string
  kind: string
}

function integer(
  raw: string,
  title: string,
  errors: string[],
  min = 0,
  max = Number.MAX_SAFE_INTEGER,
) {
  if (
    !/^\d+$/.test(raw) ||
    !Number.isSafeInteger(Number(raw)) ||
    Number(raw) < min ||
    Number(raw) > max
  ) {
    errors.push(
      `${title} 값을 ${min} 이상${max < 1e10 ? ` ${max} 이하` : ""}의 정수로 입력하세요.`,
    )
  }
  return raw
}

export function checkUid(uid: string, errors: string[]) {
  if (!/^\d+$/.test(uid) || /^0+$/.test(uid)) {
    errors.push("UID는 0보다 큰 숫자로 입력하세요.")
  }
}

export type DiskInput = {
  uid: string
  prefix: string
  setId: string
  rarity: string
  slot: string
  star: string
  level: string
  mainIndex: number
  subs: { index: number; adds: string }[]
}

export function buildDisk(input: DiskInput): CommandResult {
  const errors: string[] = []
  const warnings: string[] = []
  checkUid(input.uid, errors)
  const rarity = integer(input.rarity, "등급 코드 C", errors, 0, 9)
  const level = integer(input.level, "레벨", errors, 0, 15)
  const star = integer(input.star, "Star", errors)
  const main = diskStats[input.mainIndex]
  const base = String(main?.main ?? "")
  if (main?.main == null) errors.push("이 슬롯에서 고를 수 있는 주옵션이 아닙니다.")
  integer(base, "주옵션 base_value", errors)
  const equip = `${input.setId}${rarity}${input.slot}`
  const args = [
    "create-equip",
    input.uid,
    equip,
    level,
    star,
    main?.id ?? "",
    base,
    "0",
  ]
  const seen = new Set<string>()
  input.subs.forEach((sub, i) => {
    if (sub.index < 0) return
    const stat: DiskStat | undefined = diskStats[sub.index]
    if (!stat || stat.sub == null) {
      errors.push(`부옵션 ${i + 1}을 다시 선택하세요.`)
      return
    }
    if (seen.has(stat.id)) errors.push(`부옵션 ID ${stat.id}이 중복됩니다.`)
    seen.add(stat.id)
    if (stat.id === main?.id) {
      warnings.push("주옵션과 같은 부옵션이 선택되었습니다. 서버 허용 여부를 확인하세요.")
    }
    const adds = integer(sub.adds, `부옵션 ${i + 1} 강화 횟수`, errors, 0, 5)
    args.push(stat.id, String(stat.sub), String(Number(adds) + 1))
  })
  return {
    command: `${input.prefix} ${args.join(" ")}`,
    errors,
    warnings,
    summary: `ID 조합: ${input.setId} + ${rarity} + ${input.slot} → ${equip} · S등급 레벨 연동`,
    kind: "CREATE EQUIP",
  }
}

export type WeaponInput = {
  uid: string
  prefix: string
  weaponId: string
  level: string
  rarity: string
  refine: string
}

export function buildWeapon(input: WeaponInput): CommandResult {
  const errors: string[] = []
  checkUid(input.uid, errors)
  const args = [
    "create-weapon",
    input.uid,
    integer(input.weaponId, "무기 ID", errors, 1),
    integer(input.level, "레벨", errors),
    integer(input.rarity, "Rarity", errors),
    integer(input.refine, "Refinement", errors, 1),
  ]
  return {
    command: `${input.prefix} ${args.join(" ")}`,
    errors,
    warnings: [],
    summary: "인자 순서: UID → 무기 ID → 레벨 → Rarity → Refinement",
    kind: "CREATE WEAPON",
  }
}

export type TalentInput = {
  uid: string
  prefix: string
  characterId: string
  talent: string
}

export function buildTalent(input: TalentInput): CommandResult {
  const errors: string[] = []
  checkUid(input.uid, errors)
  const args = [
    "mod-avatar-meta",
    "talents",
    input.uid,
    integer(input.characterId, "캐릭터 ID", errors, 1),
    integer(input.talent, "돌파 단계", errors, 0, 6),
  ]
  return {
    command: `${input.prefix} ${args.join(" ")}`,
    errors,
    warnings: [],
    summary: "선택한 돌파 숫자(0~6)를 그대로 전달합니다.",
    kind: "MOD AVATAR META",
  }
}

export function buildRandom(input: {
  uid: string
  prefix: string
  amount: string
}): CommandResult {
  const errors: string[] = []
  checkUid(input.uid, errors)
  const args = [
    "random-equip",
    input.uid,
    integer(input.amount, "생성 수량", errors, 1),
  ]
  return {
    command: `${input.prefix} ${args.join(" ")}`,
    errors,
    warnings: [],
    summary: "선택한 UID에 대한 랜덤 디스크 생성 명령어입니다.",
    kind: "RANDOM EQUIP",
  }
}

export function characterBundle(input: {
  uid: string
  prefix: string
  characterId: string
  talent: string
  weaponId: string
  weaponLevel: string
  weaponRarity: string
  refine: string
  pieces: Record<string, DiskPiece>
}) {
  const talent = buildTalent({
    uid: input.uid,
    prefix: input.prefix,
    characterId: input.characterId,
    talent: input.talent,
  })
  const lines: { title: string; command: string }[] = []
  const errors = [...talent.errors]
  if (!talent.errors.length) {
    lines.push({ title: "돌파", command: talent.command })
  }
  if (input.weaponId.trim()) {
    const weapon = buildWeapon({
      uid: input.uid,
      prefix: input.prefix,
      weaponId: input.weaponId,
      level: input.weaponLevel,
      rarity: input.weaponRarity,
      refine: input.refine,
    })
    errors.push(...weapon.errors)
    if (!weapon.errors.length) lines.push({ title: "W-엔진", command: weapon.command })
  }
  for (const slot of ["1", "2", "3", "4", "5", "6"]) {
    const piece = input.pieces[slot]
    if (!piece) continue
    const disk = buildDisk({
      uid: input.uid,
      prefix: input.prefix,
      rarity: "4",
      slot,
      ...piece,
    })
    errors.push(...disk.errors)
    if (!disk.errors.length) lines.push({ title: `디스크 ${slot}`, command: disk.command })
  }
  return { lines, errors }
}

export function exampleDisk(uid: string, prefix: string) {
  return buildDisk({
    uid,
    prefix,
    setId: "341",
    rarity: "4",
    slot: "1",
    star: "5",
    level: "15",
    mainIndex: 0,
    subs: [
      { index: 9, adds: "2" },
      { index: 4, adds: "1" },
      { index: 1, adds: "1" },
      { index: 11, adds: "1" },
    ],
  })
}
