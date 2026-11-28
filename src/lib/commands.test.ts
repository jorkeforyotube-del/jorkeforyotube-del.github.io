import assert from "node:assert/strict"
import test from "node:test"
import { buildTalent, buildWeapon, characterBundle, exampleDisk } from "./commands"
import { blankPiece } from "./presets"

test("disk example keeps base values and add counts", () => {
  const built = exampleDisk("666", "zig build ctl --")
  assert.deepEqual(built.errors, [])
  assert.equal(
    built.command,
    "zig build ctl -- create-equip 666 34141 15 5 11103 550 0 31203 9 3 12102 300 2 12103 19 2 20103 240 2",
  )
})

test("remielle signature weapon command", () => {
  const built = buildWeapon({
    uid: "666",
    prefix: "zig build ctl --",
    weaponId: "14158",
    level: "60",
    rarity: "5",
    refine: "1",
  })
  assert.deepEqual(built.errors, [])
  assert.equal(
    built.command,
    "zig build ctl -- create-weapon 666 14158 60 5 1",
  )
})

test("a character bundle keeps cinema, weapon, and only filled disk slots", () => {
  const piece = blankPiece()
  piece.setId = "341"
  piece.level = "15"
  piece.star = "5"
  piece.mainIndex = 1
  const built = characterBundle({
    uid: "666",
    prefix: "ctl --",
    characterId: "1671",
    talent: "1",
    weaponId: "14167",
    weaponLevel: "60",
    weaponRarity: "5",
    refine: "1",
    pieces: { "2": piece },
  })
  assert.deepEqual(built.errors, [])
  assert.deepEqual(built.lines.map((line) => line.title), ["돌파", "W-엔진", "디스크 2"])
  assert.equal(built.lines[0].command, "ctl -- mod-avatar-meta talents 666 1671 1")
  assert.equal(built.lines[1].command, "ctl -- create-weapon 666 14167 60 5 1")
  assert.equal(built.lines[2].command, "ctl -- create-equip 666 34142 15 5 12103 79 0")
})

test("talent passes the chosen cinema number", () => {
  const built = buildTalent({
    uid: "666",
    prefix: "ctl --",
    characterId: "1581",
    talent: "6",
  })
  assert.equal(built.command, "ctl -- mod-avatar-meta talents 666 1581 6")
})
