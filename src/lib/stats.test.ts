import assert from "node:assert/strict"
import test from "node:test"
import type { DiskPiece } from "./presets"
import { collectSetBonus, finalizeStats, statSheet, twoPieceBonus } from "./stats"
import { baseStats } from "../data/base-stats"

const bare = {
  setId: "310",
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

test("secilia headline matches the 3.5.0 gachabase card", () => {
  const sheet = statSheet(1671, {})
  const find = (label: string) => sheet.rows.find((row) => row.label === label)
  assert.equal(find("HP")?.base, "8609")
  assert.equal(find("공격력")?.base, "758")
  assert.equal(find("방어력")?.base, "594")
  assert.equal(find("치명타 확률")?.base, "19.4%")
  assert.equal(find("이상 마스터리")?.base, "92")
  assert.equal(find("이상 장악")?.base, "93")
})

test("anby headline matches the level 60 gachabase card", () => {
  const sheet = statSheet(1011, {})
  const find = (label: string) => sheet.rows.find((row) => row.label === label)
  assert.equal(find("HP")?.base, "7500")
  assert.equal(find("공격력")?.base, "658")
  assert.equal(find("방어력")?.base, "612")
  assert.equal(find("충격력")?.base, "136")
  assert.equal(find("치명타 확률")?.base, "5%")
  assert.equal(find("이상 마스터리")?.base, "93")
  assert.equal(find("에너지 회복")?.base, "1.2")
})

test("flat attack from a disk is added after percent", () => {
  const anby = baseStats[1011]
  const worn = finalizeStats(anby, {
    hp: 0, hpPct: 0, atk: 316, atkPct: 10, def: 0, defPct: 0,
    impact: 0, impactPct: 0, cr: 0, cd: 0, am: 0, amPct: 0,
    ap: 0, er: 0, penPct: 0, dmg: {},
  })
  assert.equal(worn.atk, Math.floor(658 * 1.1) + 316)
})

test("two-piece crit and four-piece rank stele", () => {
  assert.equal(twoPieceBonus("치명타 확률+8%").bonus.cr, 8)
  assert.equal(twoPieceBonus("에너지 자동 회복+20%").bonus.er, 0.2)
  assert.equal(twoPieceBonus("에테르 피해+10%").bonus.dmg["에테르"], 10)
  const wood = collectSetBonus(new Map([[310, 2]]))
  assert.equal(wood.bonus.cr, 8)
  const stele = collectSetBonus(new Map([[343, 4]]))
  assert.equal(stele.bonus.defPct, 16)
  assert.equal(stele.bonus.cr, 12)
})

test("a single disk does not grant the two-piece bonus", () => {
  const piece: DiskPiece = bare
  const sheet = statSheet(1011, { "1": piece })
  const cr = sheet.rows.find((row) => row.label === "치명타 확률")
  assert.equal(cr?.equipped, "5%")
  const hp = sheet.rows.find((row) => row.label === "HP")
  assert.equal(hp?.equipped, String(7500 + 2200))
})
