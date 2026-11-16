import {
  CARD_H,
  CARD_W,
  clampImagePlace,
  elementTheme,
  formatCount,
  frameLayout,
  getMaterial,
  type CardSlot,
  type ImagePlace,
  type Rarity,
  type StatChip,
  type StatKind,
} from "./card-model"

export type CardFonts = {
  display: string
  sans: string
}

export type CardArt = {
  agent: CanvasImageSource | null
  portrait: CanvasImageSource | null
  icons: Map<string, CanvasImageSource>
}

export type CardPaint = {
  name: string
  element: string
  rank: "S" | "A"
  place: ImagePlace
  slots: CardSlot[]
  stats: StatChip[]
  footer1: string
  footer2: string
  showMark: boolean
  seed: number
}

const FRAME: Record<Rarity, { edge: string; mid: string; deep: string; glow: string }> = {
  green: { edge: "#9dffdf", mid: "#1f8f6e", deep: "#0c3a2e", glow: "rgba(90,255,196,0.45)" },
  blue: { edge: "#b5dcff", mid: "#2d74c4", deep: "#102844", glow: "rgba(90,170,255,0.4)" },
  purple: { edge: "#e4d0ff", mid: "#6d4ad4", deep: "#241448", glow: "rgba(170,120,255,0.45)" },
  violet: { edge: "#f0d8ff", mid: "#8a4ec8", deep: "#2c1248", glow: "rgba(210,140,255,0.45)" },
  gold: { edge: "#ffe3a8", mid: "#c4892a", deep: "#3c280c", glow: "rgba(255,196,80,0.45)" },
  red: { edge: "#ffc0c6", mid: "#c44555", deep: "#3a1218", glow: "rgba(255,90,100,0.4)" },
  bronze: { edge: "#f0d2b0", mid: "#8a5a32", deep: "#2c1c10", glow: "rgba(210,150,90,0.35)" },
}

export function drawCard(
  ctx: CanvasRenderingContext2D,
  paint: CardPaint,
  art: CardArt,
  fonts: CardFonts,
) {
  const theme = elementTheme(paint.element)
  ctx.clearRect(0, 0, CARD_W, CARD_H)
  drawBackdrop(ctx, theme, paint.seed)
  drawPortrait(ctx, art, theme, clampImagePlace(paint.place))
  drawIdentity(ctx, paint, fonts, theme)
  drawSlots(ctx, paint.slots, art, fonts)
  drawStats(ctx, paint.stats, fonts)
  drawFooter(ctx, paint, fonts)
}

function drawBackdrop(
  ctx: CanvasRenderingContext2D,
  theme: ReturnType<typeof elementTheme>,
  seed: number,
) {
  const sky = ctx.createLinearGradient(0, 0, 0, CARD_H)
  sky.addColorStop(0, "#161226")
  sky.addColorStop(0.42, theme.deep)
  sky.addColorStop(0.62, "#07060c")
  sky.addColorStop(1, "#050508")
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, CARD_W, CARD_H)

  const glow = ctx.createRadialGradient(620, 280, 40, 540, 340, 620)
  glow.addColorStop(0, theme.glow)
  glow.addColorStop(1, "rgba(0,0,0,0)")
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, CARD_W, 900)

  const rand = mulberry32(seed || 1)
  ctx.fillStyle = "rgba(255,255,255,0.14)"
  for (let i = 0; i < 90; i += 1) {
    const x = rand() * CARD_W
    const y = rand() * 820
    ctx.globalAlpha = 0.15 + rand() * 0.45
    ctx.fillRect(x, y, rand() > 0.8 ? 2 : 1, rand() > 0.8 ? 2 : 1)
  }
  ctx.globalAlpha = 1
}

function drawPortrait(
  ctx: CanvasRenderingContext2D,
  art: CardArt,
  theme: ReturnType<typeof elementTheme>,
  place: ImagePlace,
) {
  ctx.save()
  ctx.beginPath()
  ctx.rect(0, 0, CARD_W, 880)
  ctx.clip()
  if (art.portrait) {
    drawPlaced(ctx, art.portrait, 0, 0, CARD_W, 860, place, "cover")
  } else if (art.agent) {
    const fitted = placedRect(art.agent, 160, 36, 760, 700, place, "contain-bottom")
    if (fitted) {
      ctx.fillStyle = "rgba(0,0,0,0.28)"
      ctx.beginPath()
      ctx.ellipse(fitted.x + fitted.w / 2, fitted.y + fitted.h - 8, Math.min(220, fitted.w * 0.38), 28, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.drawImage(art.agent, fitted.x, fitted.y, fitted.w, fitted.h)
    }
  }
  ctx.restore()

  const fade = ctx.createLinearGradient(0, 520, 0, 900)
  fade.addColorStop(0, "rgba(5,5,8,0)")
  fade.addColorStop(0.55, "rgba(5,5,8,0.2)")
  fade.addColorStop(1, "#07060c")
  ctx.fillStyle = fade
  ctx.fillRect(0, 500, CARD_W, 420)

  ctx.strokeStyle = theme.accent
  ctx.globalAlpha = 0.35
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(48, 848)
  ctx.lineTo(420, 848)
  ctx.stroke()
  ctx.globalAlpha = 1
}

function drawIdentity(
  ctx: CanvasRenderingContext2D,
  paint: CardPaint,
  fonts: CardFonts,
  theme: ReturnType<typeof elementTheme>,
) {
  const sRank = paint.rank === "S"
  roundRect(ctx, 40, 40, 88, 96, 16)
  ctx.fillStyle = "rgba(8,8,12,0.78)"
  ctx.fill()
  ctx.lineWidth = 2
  ctx.strokeStyle = sRank ? "rgba(255,214,120,0.95)" : "rgba(208,176,255,0.95)"
  ctx.stroke()
  ctx.font = `400 58px ${fonts.display}`
  ctx.fillStyle = sRank ? "#ffe08a" : "#d7c2ff"
  ctx.textAlign = "center"
  ctx.textBaseline = "middle"
  ctx.fillText(paint.rank, 84, 88)

  if (paint.showMark) drawMark(ctx, fonts)

  const glyphX = 56
  const glyphY = 792
  drawElementGlyph(ctx, paint.element, glyphX, glyphY, 34, theme.accent)
  const name = paint.name.trim() || "AGENT"
  let size = 76
  ctx.textAlign = "left"
  ctx.textBaseline = "middle"
  ctx.fillStyle = "#ffffff"
  do {
    ctx.font = `400 ${size}px ${fonts.display}`
    size -= 2
  } while (ctx.measureText(name).width > 860 && size > 34)
  ctx.shadowColor = "rgba(0,0,0,0.65)"
  ctx.shadowBlur = 12
  ctx.fillText(name, 112, glyphY + 2)
  ctx.shadowBlur = 0
}

function drawMark(ctx: CanvasRenderingContext2D, fonts: CardFonts) {
  ctx.save()
  ctx.translate(948, 78)
  ctx.lineCap = "square"
  ctx.strokeStyle = "#f4f4f4"
  ctx.lineWidth = 10
  const z = (x: number, y: number, s: number) => {
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x + s, y)
    ctx.lineTo(x, y + s)
    ctx.lineTo(x + s, y + s)
    ctx.stroke()
  }
  z(-46, -28, 28)
  z(-8, -8, 28)
  ctx.font = `700 16px ${fonts.sans}`
  ctx.fillStyle = "rgba(255,255,255,0.8)"
  ctx.textAlign = "center"
  ctx.textBaseline = "top"
  ctx.fillText("Z·Z·Z", -4, 28)
  ctx.restore()
}

function drawSlots(
  ctx: CanvasRenderingContext2D,
  slots: CardSlot[],
  art: CardArt,
  fonts: CardFonts,
) {
  const boxes = frameLayout(slots.length)
  slots.forEach((slot, index) => {
    const box = boxes[index]
    const material = getMaterial(slot.materialId)
    if (!box || !material) return
    const frame = FRAME[material.rarity]
    ctx.save()
    ctx.shadowColor = frame.glow
    ctx.shadowBlur = 22
    chamfer(ctx, box.x, box.y, box.size, box.size, box.size * 0.16)
    const fill = ctx.createLinearGradient(box.x, box.y, box.x, box.y + box.size)
    fill.addColorStop(0, frame.mid)
    fill.addColorStop(1, frame.deep)
    ctx.fillStyle = fill
    ctx.fill()
    ctx.shadowBlur = 0
    ctx.lineWidth = 7
    ctx.strokeStyle = frame.edge
    ctx.stroke()
    ctx.restore()

    const custom = slot.icon ? art.icons.get(slot.icon) : undefined
    ctx.save()
    chamfer(ctx, box.x + 14, box.y + 14, box.size - 28, box.size - 28, box.size * 0.12)
    ctx.clip()
    if (custom) {
      containImage(ctx, custom, box.x + 22, box.y + 22, box.size - 44, box.size - 44, "center")
    } else {
      drawIcon(ctx, material.icon, box.x + box.size / 2, box.y + box.size / 2, box.size * 0.34, frame.edge)
    }
    ctx.restore()

    ctx.font = `700 32px ${fonts.sans}`
    ctx.fillStyle = "#ffffff"
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.shadowColor = "rgba(0,0,0,0.8)"
    ctx.shadowBlur = 8
    ctx.fillText(`x${formatCount(slot.qty)}`, box.x + box.size / 2, box.labelY)
    ctx.shadowBlur = 0
  })
}

function drawStats(ctx: CanvasRenderingContext2D, stats: StatChip[], fonts: CardFonts) {
  const visible = stats.filter((item) => item.value.trim())
  const top = visible.filter((item) => ["hp", "atk", "def", "impact", "cr", "cd"].includes(item.id))
  const bottom = visible.filter((item) => !top.includes(item))
  if (top.length) drawStatRow(ctx, top, 1556, 26, fonts.sans)
  if (bottom.length) drawStatRow(ctx, bottom, 1604, 22, fonts.sans)
}

function drawStatRow(
  ctx: CanvasRenderingContext2D,
  items: StatChip[],
  y: number,
  fontSize: number,
  font: string,
) {
  ctx.font = `700 ${fontSize}px ${font}`
  const icon = fontSize * 0.85
  const gap = 26
  const widths = items.map((item) => icon + 8 + ctx.measureText(item.value).width)
  const total = widths.reduce((sum, width) => sum + width, 0) + gap * Math.max(0, items.length - 1)
  let x = (CARD_W - total) / 2
  items.forEach((item, index) => {
    drawStatIcon(ctx, item.kind, x + icon / 2, y, icon / 2)
    ctx.fillStyle = "#f7f7f7"
    ctx.textAlign = "left"
    ctx.textBaseline = "middle"
    ctx.fillText(item.value, x + icon + 8, y + 1)
    x += widths[index] + gap
  })
}

function drawFooter(ctx: CanvasRenderingContext2D, paint: CardPaint, fonts: CardFonts) {
  const lines = [paint.footer1, paint.footer2].map((line) => line.trim()).filter(Boolean)
  if (!lines.length) return
  ctx.font = `500 22px ${fonts.sans}`
  ctx.fillStyle = "rgba(255,255,255,0.82)"
  ctx.textAlign = "center"
  ctx.textBaseline = "middle"
  lines.forEach((line, index) => {
    ctx.fillText(line, CARD_W / 2, 1648 + index * 0 - (lines.length === 2 ? 16 : 0) + index * 32)
  })
}

function drawElementGlyph(
  ctx: CanvasRenderingContext2D,
  element: string,
  x: number,
  y: number,
  r: number,
  color: string,
) {
  ctx.save()
  ctx.translate(x, y)
  ctx.strokeStyle = color
  ctx.fillStyle = color
  ctx.lineWidth = 4
  ctx.lineCap = "round"
  ctx.shadowColor = color
  ctx.shadowBlur = 16
  if (element === "얼음") {
    for (let i = 0; i < 6; i += 1) {
      const a = (Math.PI / 3) * i
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r)
      ctx.stroke()
    }
    ctx.beginPath()
    ctx.arc(0, 0, r * 0.38, 0, Math.PI * 2)
    ctx.stroke()
  } else if (element === "불" || element === "창세 화염") {
    ctx.beginPath()
    ctx.moveTo(0, r)
    ctx.bezierCurveTo(r, r * 0.2, r * 0.4, -r * 0.2, 0, -r)
    ctx.bezierCurveTo(-r * 0.2, -r * 0.1, -r * 0.9, r * 0.2, 0, r)
    ctx.fill()
  } else if (element === "전기") {
    ctx.beginPath()
    ctx.moveTo(r * 0.15, -r)
    ctx.lineTo(-r * 0.45, r * 0.05)
    ctx.lineTo(r * 0.05, r * 0.05)
    ctx.lineTo(-r * 0.15, r)
    ctx.lineTo(r * 0.55, -r * 0.08)
    ctx.lineTo(0, -r * 0.08)
    ctx.closePath()
    ctx.fill()
  } else if (element === "바람") {
    ctx.beginPath()
    ctx.arc(0, 0, r * 0.75, Math.PI * 0.2, Math.PI * 1.7)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(0, 0, r * 0.4, Math.PI, Math.PI * 2.4)
    ctx.stroke()
  } else if (element === "에테르" || element === "현묵") {
    ctx.beginPath()
    ctx.moveTo(0, -r)
    ctx.lineTo(r * 0.72, 0)
    ctx.lineTo(0, r)
    ctx.lineTo(-r * 0.72, 0)
    ctx.closePath()
    ctx.stroke()
  } else {
    ctx.beginPath()
    ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(-r * 0.45, 0)
    ctx.lineTo(r * 0.45, 0)
    ctx.moveTo(0, -r * 0.45)
    ctx.lineTo(0, r * 0.45)
    ctx.stroke()
  }
  ctx.restore()
}

function drawIcon(
  ctx: CanvasRenderingContext2D,
  kind: string,
  x: number,
  y: number,
  r: number,
  color: string,
) {
  ctx.save()
  ctx.translate(x, y)
  ctx.strokeStyle = color
  ctx.fillStyle = color
  ctx.lineWidth = Math.max(3, r * 0.12)
  ctx.lineJoin = "round"
  ctx.lineCap = "round"
  if (kind === "shard") {
    ctx.rotate(-0.5)
    ctx.beginPath()
    ctx.moveTo(0, -r)
    ctx.quadraticCurveTo(r * 0.9, -r * 0.1, r * 0.2, r)
    ctx.quadraticCurveTo(-r * 0.3, r * 0.2, -r * 0.7, -r * 0.3)
    ctx.closePath()
    ctx.fill()
  } else if (kind === "helix") {
    ctx.beginPath()
    ctx.ellipse(-r * 0.18, 0, r * 0.38, r * 0.9, 0.4, 0, Math.PI * 2)
    ctx.stroke()
    ctx.beginPath()
    ctx.ellipse(r * 0.18, 0, r * 0.38, r * 0.9, -0.4, 0, Math.PI * 2)
    ctx.stroke()
  } else if (kind === "core") {
    ctx.beginPath()
    ctx.arc(0, 0, r * 0.42, 0, Math.PI * 2)
    ctx.fill()
    for (let i = 0; i < 4; i += 1) {
      const a = (Math.PI / 2) * i + 0.4
      ctx.beginPath()
      ctx.moveTo(Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55)
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r)
      ctx.stroke()
    }
  } else if (kind === "horns") {
    ctx.beginPath()
    ctx.moveTo(-r * 0.8, r * 0.6)
    ctx.quadraticCurveTo(-r * 0.9, -r * 0.8, -r * 0.1, -r * 0.2)
    ctx.quadraticCurveTo(-r * 0.2, r * 0.2, -r * 0.8, r * 0.6)
    ctx.fill()
    ctx.beginPath()
    ctx.moveTo(r * 0.8, r * 0.6)
    ctx.quadraticCurveTo(r * 0.9, -r * 0.8, r * 0.1, -r * 0.2)
    ctx.quadraticCurveTo(r * 0.2, r * 0.2, r * 0.8, r * 0.6)
    ctx.fill()
  } else if (kind === "badge") {
    fillStar(ctx, 0, 0, r * 0.85, color, color)
  } else if (kind === "plating") {
    ctx.beginPath()
    ctx.moveTo(-r, -r * 0.2)
    ctx.lineTo(-r * 0.2, -r * 0.7)
    ctx.lineTo(r * 0.8, -r * 0.1)
    ctx.lineTo(r * 0.2, r * 0.8)
    ctx.closePath()
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(-r * 0.4, r * 0.15)
    ctx.lineTo(r * 0.15, r * 0.55)
    ctx.stroke()
  } else if (kind === "blade") {
    ctx.beginPath()
    ctx.moveTo(0, -r)
    ctx.lineTo(r * 0.28, r * 0.35)
    ctx.lineTo(0, r * 0.15)
    ctx.lineTo(-r * 0.28, r * 0.35)
    ctx.closePath()
    ctx.fill()
    ctx.fillRect(-r * 0.1, r * 0.35, r * 0.2, r * 0.5)
  } else if (kind === "crest") {
    ctx.beginPath()
    ctx.moveTo(0, -r)
    ctx.lineTo(r * 0.7, -r * 0.2)
    ctx.lineTo(r * 0.45, r * 0.85)
    ctx.lineTo(0, r * 0.45)
    ctx.lineTo(-r * 0.45, r * 0.85)
    ctx.lineTo(-r * 0.7, -r * 0.2)
    ctx.closePath()
    ctx.stroke()
  } else if (kind === "book" || kind === "tome") {
    roundRect(ctx, -r * 0.7, -r * 0.85, r * 1.4, r * 1.7, r * 0.12)
    ctx.stroke()
    if (kind === "tome") {
      ctx.beginPath()
      ctx.arc(0, -r * 0.05, r * 0.28, 0, Math.PI * 2)
      ctx.fill()
    } else {
      ctx.beginPath()
      ctx.moveTo(-r * 0.35, -r * 0.4)
      ctx.lineTo(r * 0.4, -r * 0.4)
      ctx.moveTo(-r * 0.35, 0)
      ctx.lineTo(r * 0.4, 0)
      ctx.moveTo(-r * 0.35, r * 0.4)
      ctx.lineTo(r * 0.15, r * 0.4)
      ctx.stroke()
    }
  } else if (kind === "cards") {
    for (const dx of [-r * 0.28, 0, r * 0.28]) {
      roundRect(ctx, dx - r * 0.38, -r * 0.7, r * 0.76, r * 1.15, 6)
      ctx.stroke()
    }
  } else if (kind === "ticket") {
    roundRect(ctx, -r * 0.9, -r * 0.55, r * 1.8, r * 1.1, r * 0.18)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2)
    ctx.stroke()
  } else if (kind === "orb") {
    ctx.beginPath()
    ctx.arc(0, 0, r * 0.78, 0, Math.PI * 2)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(0, 0, r * 0.34, 0, Math.PI * 2)
    ctx.fill()
  } else if (kind === "battery") {
    roundRect(ctx, -r * 0.55, -r * 0.7, r * 1.1, r * 1.5, r * 0.12)
    ctx.stroke()
    ctx.fillRect(-r * 0.18, -r * 0.95, r * 0.36, r * 0.22)
  } else if (kind === "disc") {
    ctx.beginPath()
    ctx.arc(0, 0, r * 0.82, 0, Math.PI * 2)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2)
    ctx.stroke()
  } else if (kind === "board") {
    roundRect(ctx, -r * 0.8, -r * 0.55, r * 1.6, r * 1.1, 8)
    ctx.stroke()
    ctx.fillRect(-r * 0.45, -r * 0.15, r * 0.28, r * 0.28)
    ctx.fillRect(r * 0.05, -r * 0.15, r * 0.28, r * 0.28)
  }
  ctx.restore()
}

function drawStatIcon(ctx: CanvasRenderingContext2D, kind: StatKind, x: number, y: number, r: number) {
  const tint: Record<StatKind, string> = {
    hp: "#ffffff",
    atk: "#ffffff",
    def: "#ffffff",
    impact: "#ffffff",
    cr: "#ffd0dc",
    cd: "#ff8b98",
    am: "#e4d4ff",
    ap: "#b9ddff",
    er: "#ffe08a",
  }
  ctx.save()
  ctx.translate(x, y)
  ctx.strokeStyle = tint[kind]
  ctx.fillStyle = tint[kind]
  ctx.lineWidth = 2
  if (kind === "hp") {
    ctx.beginPath()
    ctx.moveTo(0, r * 0.75)
    ctx.bezierCurveTo(-r * 1.3, r * 0.1, -r * 0.7, -r, 0, -r * 0.35)
    ctx.bezierCurveTo(r * 0.7, -r, r * 1.3, r * 0.1, 0, r * 0.75)
    ctx.fill()
  } else if (kind === "atk") {
    ctx.beginPath()
    ctx.moveTo(0, -r)
    ctx.lineTo(r * 0.28, r * 0.15)
    ctx.lineTo(0, 0)
    ctx.lineTo(-r * 0.28, r * 0.15)
    ctx.closePath()
    ctx.fill()
    ctx.fillRect(-r * 0.08, r * 0.15, r * 0.16, r * 0.7)
  } else if (kind === "def") {
    ctx.beginPath()
    ctx.moveTo(0, -r)
    ctx.lineTo(r * 0.8, -r * 0.45)
    ctx.lineTo(r * 0.55, r * 0.55)
    ctx.lineTo(0, r)
    ctx.lineTo(-r * 0.55, r * 0.55)
    ctx.lineTo(-r * 0.8, -r * 0.45)
    ctx.closePath()
    ctx.stroke()
  } else if (kind === "impact") {
    ctx.beginPath()
    ctx.arc(0, 0, r * 0.35, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.arc(0, 0, r * 0.8, 0, Math.PI * 2)
    ctx.stroke()
  } else if (kind === "cr" || kind === "cd") {
    fillStar(ctx, 0, 0, r * 0.9, tint[kind], tint[kind])
  } else if (kind === "am") {
    ctx.beginPath()
    ctx.arc(0, 0, r * 0.7, 0.4, Math.PI * 1.8)
    ctx.stroke()
  } else if (kind === "ap") {
    ctx.beginPath()
    ctx.arc(0, -r * 0.15, r * 0.48, 0, Math.PI * 2)
    ctx.fill()
  } else {
    ctx.beginPath()
    ctx.moveTo(r * 0.15, -r)
    ctx.lineTo(-r * 0.4, r * 0.05)
    ctx.lineTo(0, r * 0.05)
    ctx.lineTo(-r * 0.15, r)
    ctx.lineTo(r * 0.5, -r * 0.05)
    ctx.lineTo(r * 0.05, -r * 0.05)
    ctx.closePath()
    ctx.fill()
  }
  ctx.restore()
}

function fillStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  fill: string,
  stroke: string,
) {
  ctx.beginPath()
  for (let i = 0; i < 5; i += 1) {
    const outer = -Math.PI / 2 + (i * Math.PI * 2) / 5
    const inner = outer + Math.PI / 5
    const ox = x + Math.cos(outer) * r
    const oy = y + Math.sin(outer) * r
    const ix = x + Math.cos(inner) * r * 0.42
    const iy = y + Math.sin(inner) * r * 0.42
    if (i === 0) ctx.moveTo(ox, oy)
    else ctx.lineTo(ox, oy)
    ctx.lineTo(ix, iy)
  }
  ctx.closePath()
  ctx.fillStyle = fill
  ctx.strokeStyle = stroke
  ctx.fill()
}

function chamfer(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  cut: number,
) {
  ctx.beginPath()
  ctx.moveTo(x + cut, y)
  ctx.lineTo(x + w - cut, y)
  ctx.lineTo(x + w, y + cut)
  ctx.lineTo(x + w, y + h - cut)
  ctx.lineTo(x + w - cut, y + h)
  ctx.lineTo(x + cut, y + h)
  ctx.lineTo(x, y + h - cut)
  ctx.lineTo(x, y + cut)
  ctx.closePath()
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.arcTo(x + w, y, x + w, y + h, radius)
  ctx.arcTo(x + w, y + h, x, y + h, radius)
  ctx.arcTo(x, y + h, x, y, radius)
  ctx.arcTo(x, y, x + w, y, radius)
  ctx.closePath()
}

function drawPlaced(
  ctx: CanvasRenderingContext2D,
  image: CanvasImageSource,
  x: number,
  y: number,
  w: number,
  h: number,
  place: ImagePlace,
  mode: "cover" | "contain-bottom",
) {
  const fitted = placedRect(image, x, y, w, h, place, mode)
  if (!fitted) return
  ctx.drawImage(image, fitted.x, fitted.y, fitted.w, fitted.h)
}

function placedRect(
  image: CanvasImageSource,
  x: number,
  y: number,
  w: number,
  h: number,
  place: ImagePlace,
  mode: "cover" | "contain-bottom",
) {
  const size = sourceSize(image)
  if (!size) return null
  const fit = mode === "cover" ? Math.max(w / size.w, h / size.h) : Math.min(w / size.w, h / size.h)
  const dw = size.w * fit * place.scale
  const dh = size.h * fit * place.scale
  const dx = x + (w - dw) / 2 + place.x
  const dy = mode === "contain-bottom" ? y + h - dh + place.y : y + (h - dh) / 2 + place.y
  return { x: dx, y: dy, w: dw, h: dh }
}

function containImage(
  ctx: CanvasRenderingContext2D,
  image: CanvasImageSource,
  x: number,
  y: number,
  w: number,
  h: number,
  align: "center" | "bottom",
) {
  const size = sourceSize(image)
  if (!size) return
  const scale = Math.min(w / size.w, h / size.h)
  const dw = size.w * scale
  const dh = size.h * scale
  const dx = x + (w - dw) / 2
  const dy = align === "bottom" ? y + h - dh : y + (h - dh) / 2
  ctx.drawImage(image, dx, dy, dw, dh)
}

function sourceSize(image: CanvasImageSource) {
  if ("naturalWidth" in image && image.naturalWidth) {
    return { w: image.naturalWidth, h: image.naturalHeight }
  }
  if ("width" in image && typeof image.width === "number" && image.width > 0 && typeof image.height === "number") {
    return { w: image.width, h: image.height }
  }
  return null
}

function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
