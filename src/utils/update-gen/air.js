import { drawPaperSongCard, STAR_SIZE } from './star'

const FONT = "'NewRodin', 'UDShinGo SC', 'Noto Sans JP', 'Noto Sans SC', sans-serif"

function drawAirTitle(ctx, title) {
  const text = String(title || '').replace(/\s+/g, ' ').trim()
  const layer = document.createElement('canvas')
  layer.width = Math.max(1190, [...text].length * 115 + 32)
  layer.height = 175
  const lc = layer.getContext('2d')
  lc.textBaseline = 'alphabetic'
  lc.textAlign = 'left'
  lc.lineJoin = 'miter'
  lc.miterLimit = 2
  const glyphs = []
  let width = 0
  for (const ch of text) {
    const size = /[0-9]/.test(ch) ? 98 : 82
    lc.font = `900 ${size}px ${FONT}`
    glyphs.push({ ch, size, x: width + 14 })
    width += lc.measureText(ch).width + 3
  }
  const paint = (color, stroke = 0) => {
    lc.fillStyle = lc.strokeStyle = color
    lc.lineWidth = stroke
    for (const { ch, size, x } of glyphs) {
      lc.font = `900 ${size}px ${FONT}`
      if (stroke) lc.strokeText(ch, x, 143)
      else lc.fillText(ch, x, 143)
    }
  }
  // AIR 的细层叠边：灰银 / 白 / 淡紫 / 白 / 金色，字面为深紫色。
  paint('#d7d6d2', 14)
  paint('#ffffff', 12)
  paint('#b9a2c3', 10)
  paint('#fffbd8', 8)
  const gold = lc.createLinearGradient(0, 60, 100, 150)
  gold.addColorStop(0, '#f1e76a')
  gold.addColorStop(0.5, '#f5cf67')
  gold.addColorStop(1, '#d9a36b')
  paint(gold, 5.5)
  paint('#30102e')
  // 亮带裁在文字轮廓内，保留官图的斜向玻璃反光。
  lc.globalCompositeOperation = 'source-atop'
  lc.fillStyle = 'rgba(174, 122, 199, .32)'
  for (let x = -130; x < width + 160; x += 165) {
    lc.beginPath()
    lc.moveTo(x, 175)
    lc.lineTo(x + 43, 175)
    lc.lineTo(x + 218, 0)
    lc.lineTo(x + 175, 0)
    lc.closePath()
    lc.fill()
  }
  lc.fillStyle = 'rgba(255,255,255,.92)'
  for (const [fraction, y] of [[0.2, 79], [0.48, 132], [0.8, 86]]) {
    const x = width * fraction
    lc.beginPath()
    lc.moveTo(x - 8, y)
    lc.lineTo(x - 1, y - 1)
    lc.lineTo(x, y - 8)
    lc.lineTo(x + 1, y - 1)
    lc.lineTo(x + 8, y)
    lc.lineTo(x + 1, y + 1)
    lc.lineTo(x, y + 8)
    lc.lineTo(x - 1, y + 1)
    lc.closePath()
    lc.fill()
  }
  const contentWidth = Math.max(width + 25, 1)
  const scale = Math.min(1, 880 / contentWidth)
  ctx.drawImage(layer, 0, 0, Math.min(contentWidth, layer.width), 175, 230 + (880 - contentWidth * scale) / 2, 0, contentWidth * scale, 175)
}

export function airLayout(count, plus) {
  if (!count) return null
  if (count === 1) return { width: 450, height: 479, gap: 0, top: 258, columns: 1 }
  if (count === 2) return { width: 400, height: 426, gap: 28, top: 290, columns: 2 }
  if (count === 3) return { width: 326, height: 347, gap: 22, top: 324, columns: 3 }
  if (count === 4) return { width: 278, height: 295, gap: 10, top: 350, columns: 4 }
  const columns = Math.ceil(count / 2)
  const width = count <= 6 ? (plus ? 242 : 234) : Math.min(218, (1120 - (columns - 1) * 14) / columns)
  return { width, height: width * 1.06, gap: 14, top: count <= 6 ? (plus ? 189 : 217) : 203, columns, twoRows: true }
}

export function renderAir(ctx, state, imgs, ver) {
  ctx.clearRect(0, 0, STAR_SIZE.width, STAR_SIZE.height)
  const bg = imgs.bgs[ver.key]
  const scale = Math.max(STAR_SIZE.width / bg.width, STAR_SIZE.height / bg.height)
  ctx.drawImage(bg, 0, 0, bg.width * scale, bg.height * scale)
  drawAirTitle(ctx, state.title)
  const ribbon = imgs.ribbons?.[ver.key]
  if (ribbon) ctx.drawImage(ribbon, 0, 0)
  if (imgs.logoSega) ctx.drawImage(imgs.logoSega, 1048, 16, 126, 42)
  const songs = (state.songs || []).slice(0, 9)
  const layout = airLayout(songs.length, ver.airPlus)
  if (layout) {
    const row = (list, y) => {
      let x = (1190 - list.length * layout.width - (list.length - 1) * layout.gap) / 2
      for (const song of list) {
        drawPaperSongCard(ctx, song, x, y, layout.width, layout.height, true)
        x += layout.width + layout.gap
      }
    }
    row(songs.slice(0, layout.columns), layout.top)
    if (layout.twoRows) row(songs.slice(layout.columns), layout.top + layout.height + 12)
  }
  const logo = imgs.logos?.[ver.key]
  if (logo) {
    const w = songs.length > 6 ? 245 : ver.airPlus ? 275 : 294
    const h = w * logo.height / logo.width
    ctx.drawImage(logo, ver.airPlus ? 1178 - w : 900, 829 - h, w, h)
  }
  ctx.save()
  ctx.font = `500 11px ${FONT}`
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  ctx.lineJoin = 'round'
  ctx.strokeStyle = 'rgba(255,255,255,.95)'
  ctx.lineWidth = 2.5
  ctx.fillStyle = '#080808'
  const lines = String(state.credit || '').split('\n')
  lines.forEach((line, i) => {
    const y = 827 - (lines.length - 1 - i) * 15
    ctx.strokeText(line, 22, y)
    ctx.fillText(line, 22, y)
  })
  ctx.restore()
}
