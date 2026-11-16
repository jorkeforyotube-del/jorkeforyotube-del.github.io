import assert from "node:assert/strict"
import test from "node:test"
import {
  CARD_H,
  CARD_W,
  applyExample,
  applyPromotion60,
  applySkillsMax,
  defaultSlots,
  elementTheme,
  canvasFontStack,
  clampImagePlace,
  formatCount,
  frameLayout,
  getMaterial,
  parseCount,
  retargetSlots,
  statsFromBase,
} from "./card-model"

test("canvas font stack keeps a Korean fallback and does not quote generics", () => {
  assert.equal(
    canvasFontStack(`__Noto_Sans_KR_abc, __Noto_Sans_KR_Fallback_abc`, ["Malgun Gothic", "sans-serif"]),
    `"__Noto_Sans_KR_abc", "Malgun Gothic", sans-serif`,
  )
  assert.equal(canvasFontStack("", ["sans-serif"]), "sans-serif")
})

test("image placement stays inside the slider range", () => {
  assert.deepEqual(clampImagePlace(undefined), { x: 0, y: 0, scale: 1 })
  assert.deepEqual(clampImagePlace({ x: 900, y: -999, scale: 8 }), { x: 500, y: -400, scale: 2.4 })
  assert.deepEqual(clampImagePlace({ x: 12.126, y: 0, scale: 1.5 }), { x: 12.13, y: 0, scale: 1.5 })
})

test("ellen materials use the published Korean names", () => {
  const slots = defaultSlots("얼음", "강공")
  assert.equal(getMaterial(slots[0].materialId)?.name, "기본 빙결 칩")
  assert.equal(getMaterial(slots[1].materialId)?.name, "심화 빙결 칩")
  assert.equal(getMaterial(slots[2].materialId)?.name, "특화 빙결 칩")
  assert.equal(getMaterial(slots[4].materialId)?.name, "초급 강공 휘장")
  assert.equal(getMaterial(slots[6].materialId)?.name, "선구자 휘장")
  assert.equal(getMaterial("hamster")?.name, "「햄스터 우리」 접근기")
  assert.equal(getMaterial("log:3")?.name, "선임 조사원 기록")
})

test("changing agent retargets chips and badges and keeps counts", () => {
  const slots = applySkillsMax(defaultSlots("얼음", "강공"))
  const next = retargetSlots(slots, "전기", "이상")
  assert.equal(getMaterial(next[0].materialId)?.name, "기본 전기충격 칩")
  assert.equal(getMaterial(next[6].materialId)?.name, "지배자 휘장")
  assert.equal(next[2].qty, 250)
  assert.equal(next[0].qty, slots[0].qty)
})

test("unknown element chips stay marked provisional", () => {
  const material = getMaterial("chip:서슬:basic")
  assert.equal(material?.name, "기본 서슬 칩")
  assert.equal(material?.provisional, true)
})

test("counts format like a showcase card", () => {
  assert.equal(formatCount(48), "48")
  assert.equal(formatCount(289), "289")
  assert.equal(formatCount(999_999), "999999")
  assert.equal(formatCount(1_000_000), "1M")
  assert.equal(formatCount(3_300_000), "3.3M")
  assert.equal(formatCount(2_000_000), "2M")
})

test("count text accepts commas, 만, and M", () => {
  assert.equal(parseCount("3.3M"), 3_300_000)
  assert.equal(parseCount("80만"), 800_000)
  assert.equal(parseCount("1,250"), 1250)
  assert.equal(parseCount(""), 0)
  assert.equal(parseCount("abc"), null)
  assert.equal(parseCount("-4"), null)
})

test("promotion and skill presets fill only matching slots", () => {
  const slots = defaultSlots("불", "지원")
  const promoted = applyPromotion60(slots)
  assert.equal(promoted[4].qty, 4)
  assert.equal(promoted[5].qty, 32)
  assert.equal(promoted[6].qty, 30)
  assert.equal(promoted.find((slot) => slot.materialId === "log:3")?.qty, 300)
  assert.equal(promoted.find((slot) => slot.materialId === "dennies")?.qty, 800_000)
  assert.equal(promoted[0].qty, 0)
  const skilled = applySkillsMax(slots)
  assert.equal(skilled[0].qty, 25)
  assert.equal(skilled[3].qty, 5)
  assert.equal(skilled[11].qty, 0)
})

test("example counts stop at the first twelve slots", () => {
  const slots = [...defaultSlots("물리", "방어"), { materialId: "dennies", qty: 1, icon: null }]
  const filled = applyExample(slots)
  assert.deepEqual(filled.slice(0, 3).map((slot) => slot.qty), [48, 61, 43])
  assert.equal(filled[11].qty, 3_300_000)
  assert.equal(filled[12].qty, 1)
})

test("twelve frames stay inside the card and do not overlap", () => {
  const boxes = frameLayout(12)
  assert.equal(boxes.length, 12)
  for (const box of boxes) {
    assert.ok(box.x >= 0)
    assert.ok(box.x + box.size <= CARD_W)
    assert.ok(box.y >= 0)
    assert.ok(box.labelY < CARD_H - 80)
    assert.ok(box.size >= 120)
  }
  for (let i = 0; i < boxes.length; i += 1) {
    for (let j = i + 1; j < boxes.length; j += 1) {
      const a = boxes[i]
      const b = boxes[j]
      const separated = a.x + a.size <= b.x || b.x + b.size <= a.x || a.y + a.size <= b.y || b.y + b.size <= a.y
      assert.equal(separated, true)
    }
  }
})

test("empty and full grids stay bounded", () => {
  assert.deepEqual(frameLayout(0), [])
  const full = frameLayout(16)
  assert.equal(full.length, 16)
  assert.ok(full.every((box) => box.size >= 90 && box.labelY < 1520))
})

test("ice accent is cyan and missing base stats stay dashes", () => {
  assert.equal(elementTheme("얼음").accent, "#8be7ff")
  const stats = statsFromBase(undefined)
  assert.equal(stats.find((item) => item.id === "hp")?.value, "—")
  const filled = statsFromBase({
    hp: 7673, atk: 938, def: 606, impact: 93, cr: 19.4, cd: 50, am: 94, ap: 93, er: 1.2,
  })
  assert.equal(filled.find((item) => item.id === "hp")?.value, "7673")
  assert.equal(filled.find((item) => item.id === "cr")?.value, "19.4%")
  assert.equal(filled.find((item) => item.id === "cd")?.value, "50%")
  assert.equal(filled.find((item) => item.id === "er")?.value, "1.2")
})
