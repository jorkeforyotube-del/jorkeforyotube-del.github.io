import assert from "node:assert/strict"
import test from "node:test"
import { buildTalent, buildWeapon, exampleDisk } from "./commands"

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

test("talent passes the chosen cinema number", () => {
  const built = buildTalent({
    uid: "666",
    prefix: "ctl --",
    characterId: "1581",
    talent: "6",
  })
  assert.equal(built.command, "ctl -- mod-avatar-meta talents 666 1581 6")
})
