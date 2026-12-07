import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"
import { zonKit } from "./presets"
import { buildPlayerZon, mindscapeTab } from "./zon-file"

const sample = `{
    .role = .{ .avatar = "Wise" },
    .avatars = .{
        .{
            .name = "Anby",
            .level = 60,
            .rank = 6,
            .favorite = false,
            .unlocked_mindscape = 6,
            .mindscape_tab_state = .{
                false,
                false,
                false,
                true,
                true,
                true,
            },
            .show_weapon_status = .locked,
            .weapon = null,
            .equipment = .{
                .@"1" = null,
                .@"2" = null,
                .@"3" = null,
                .@"4" = null,
                .@"5" = null,
                .@"6" = null,
            },
            .awake = .{ .level = 0, .enabled = false },
            .skin_id = 0,
            .form = null,
        },
    },
    .weapons_undressed = .{
        .{ .name = "The Brimstone", .refine = 5 },
        .{ .name = "Street Superstar", .refine = 5 },
    },
    .equipment_undressed = .{
    },
}
`

test("mindscape 6 matches the save file switches", () => {
  assert.deepEqual(mindscapeTab(6), [false, false, false, true, true, true])
  assert.deepEqual(mindscapeTab(2), [true, true, false, false, false, false])
  assert.deepEqual(mindscapeTab(0), [false, false, false, false, false, false])
})

test("equipped weapon leaves the undressed list and disks use English keys", () => {
  const kit = zonKit()
  kit.talent = "2"
  kit.weaponId = "14104"
  kit.refine = "5"
  kit.pieces = {
    "1": {
      setId: "336",
      level: "15",
      star: "5",
      mainIndex: 0,
      subs: [
        { index: 3, adds: "1" },
        { index: -1, adds: "0" },
        { index: -1, adds: "0" },
        { index: -1, adds: "0" },
      ],
    },
  }
  const built = buildPlayerZon(sample, { "1011": kit })
  assert.deepEqual(built.errors, [])
  assert.equal(built.changed.join(","), "엔비")
  assert.match(built.text, /\.unlocked_mindscape = 2,/)
  assert.match(built.text, /\.weapon = \.\{ \.name = "The Brimstone", \.refine = 5 \},/)
  assert.match(built.text, /\.name = "Shining Aria \[1\]"/)
  assert.match(built.text, /\.key = "Percent HP", \.@"\+" = 1/)
  const undressed = built.text.split(".weapons_undressed")[1]?.split(".equipment_undressed")[0] ?? ""
  assert.doesNotMatch(undressed, /The Brimstone/)
  assert.match(undressed, /Street Superstar/)
})

test("real 1.zon keeps every avatar and accepts one equipped kit", () => {
  const source = readFileSync("public/player/1.zon", "utf8")
  const same = buildPlayerZon(source, {})
  assert.deepEqual(same.errors, [])
  assert.equal(same.text, source)

  const kit = zonKit()
  kit.talent = "6"
  kit.level = "60"
  kit.promotion = "6"
  kit.weaponId = "14167"
  kit.refine = "1"
  kit.pieces = {
    "4": {
      setId: "341",
      level: "15",
      star: "5",
      mainIndex: 10,
      subs: [
        { index: 11, adds: "2" },
        { index: 4, adds: "1" },
        { index: 9, adds: "0" },
        { index: 6, adds: "1" },
      ],
    },
  }
  const built = buildPlayerZon(source, { "1671": kit })
  assert.deepEqual(built.errors, [])
  assert.equal(built.changed.join(","), "세실리아")
  assert.equal(
    (built.text.match(/\.unlocked_mindscape = /g) ?? []).length,
    (source.match(/\.unlocked_mindscape = /g) ?? []).length,
  )
  const avatar = built.text.split(".weapons_undressed")[0]
  assert.match(avatar, /Lost Pearl of the Ocean's Heart/)
  assert.match(avatar, /Feathered Fate \[4\]/)
  const undressed = built.text.split(".weapons_undressed")[1]?.split(".equipment_undressed")[0] ?? ""
  assert.doesNotMatch(undressed, /Lost Pearl of the Ocean's Heart/)
  const fufu = zonKit()
  fufu.awakeLevel = "6"
  fufu.awakeEnabled = true
  const awakened = buildPlayerZon(source, { "1391": fufu })
  assert.deepEqual(awakened.errors, [])
  assert.match(awakened.text, /Ju Fufu[\s\S]*?\.awake = \.\{ \.level = 6, \.enabled = true \},/)
  const seciliaAwake = awakened.text.split('Avatar_Female_Size03_Secilia_En')[1]?.slice(0, 800) ?? ""
  assert.match(seciliaAwake, /\.awake = \.\{ \.level = 0, \.enabled = false \},/)

  const open = (built.text.match(/\{/g) ?? []).length
  const close = (built.text.match(/\}/g) ?? []).length
  assert.equal(open, close)
})
