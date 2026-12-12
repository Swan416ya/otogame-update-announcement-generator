/** STAR / STAR PLUS 官方公告比例为 1190×842，预览和导出共用原始坐标。 */
export const STAR_SIZE = { width: 1190, height: 842 }
const FONT = "'NewRodin', 'UDShinGo SC', 'Noto Sans JP', 'Noto Sans SC', sans-serif"

function drawTitle(ctx, title, plus) {
  const text = String(title || '').replace(/\s+/g, ' ').trim()
  const glyphs = []
  let width = 0
  const chars = [...text]
  const fontOf = size => `900 ${size}px ${FONT}`
  chars.forEach((ch, i) => {
    if (ch === ' ') {
      width += 20
      return
    }
    const digit = /[0-9]/.test(ch)
    const size = digit ? 98 : 73
    const scaleX = digit ? 0.8 : 1
    ctx.save()
    ctx.font = fontOf(digit ? 94 : 70)
    const advance = ctx.measureText(ch).width * scaleX
    ctx.restore()
    glyphs.push({ ch, x: width, size, scaleX, baseline: digit ? 148 : 147 })
    const next = chars[i + 1]
    const gap = !next || next === ' ' ? 0 : /[!！]/.test(next) ? 5 : digit && /[0-9]/.test(next) ? 12 : /[月日0-9]/.test(ch) ? 21 : 25
    width += advance + gap + (!plus && next && next !== ' ' ? 5 : 0)
  })
  ctx.save()
  const available = plus ? 868 : 895
  const scale = Math.min(1, available / Math.max(width, 1))
  ctx.translate((plus ? 179 : 234) + (available - width * scale) / 2, 0)
  ctx.scale(scale, 1)
  ctx.textBaseline = 'alphabetic'
  ctx.textAlign = 'left'
  ctx.lineJoin = 'miter'
  ctx.miterLimit = 2
  const outline = (color, lineWidth) => {
    ctx.strokeStyle = color
    for (const glyph of glyphs) {
      ctx.save()
      ctx.translate(glyph.x, 0)
      ctx.scale(glyph.scaleX, 1)
      ctx.font = fontOf(glyph.size)
      // 数字单独收窄，补偿横向缩放，保持左右描边的物理厚度。
      ctx.lineWidth = lineWidth / glyph.scaleX
      ctx.strokeText(glyph.ch, 0, glyph.baseline)
      ctx.restore()
    }
  }
  // 褐色描边与外侧金色细边独立于字面绘制。
  ctx.shadowColor = 'rgba(53, 32, 14, .65)'
  ctx.shadowOffsetX = 2
  ctx.shadowOffsetY = 3
  ctx.shadowBlur = 1.5
  outline('#ffe88b', 18)
  ctx.shadowColor = 'transparent'
  const brown = ctx.createLinearGradient(0, 65, 0, 160)
  brown.addColorStop(0, '#291424')
  brown.addColorStop(0.55, '#50262a')
  brown.addColorStop(1, '#321620')
  outline(brown, 15)
  // 字面为纯黄；柔光从字面向褐色描边扩散，不把渐变画进字面。
  ctx.shadowOffsetX = 0
  ctx.shadowOffsetY = 0
  ctx.shadowColor = '#ffce46'
  ctx.shadowBlur = 12
  const face = document.createElement('canvas')
  face.width = Math.ceil(width + 48)
  face.height = 220
  const fc = face.getContext('2d')
  fc.textBaseline = 'alphabetic'
  fc.fillStyle = '#fff365'
  for (const glyph of glyphs) {
    fc.save()
    fc.translate(glyph.x + 24, 0)
    fc.scale(glyph.scaleX, 1)
    fc.font = fontOf(glyph.size)
    fc.fillText(glyph.ch, 0, glyph.baseline)
    // 取完整字重与上一版内压 1.5px 的中间值：每侧内收 0.75px。
    fc.globalCompositeOperation = 'destination-out'
    fc.lineJoin = 'round'
    fc.lineWidth = 1.5 / glyph.scaleX
    fc.strokeText(glyph.ch, 0, glyph.baseline)
    fc.restore()
  }
  // 两遍光晕分别提供外围扩散和贴近字面的亮度。
  ctx.drawImage(face, -24, 0)
  ctx.shadowBlur = 6
  ctx.drawImage(face, -24, 0)
  ctx.restore()
}

export function starLogoRect(count, plus, logo) {
  const n = Math.max(1, Math.min(9, count))
  // 单曲 / 五曲来自官方图的模板匹配；中间数量平滑插值。
  const w = plus ? (n <= 5 ? 289 - (n - 1) * 14.5 : 231 - (n - 5) * 9) : n <= 4 ? 222 : 210
  const h = w * logo.height / logo.width
  const x = plus ? 1190 - (11 + (n - 1) * 3) - w : 1172 - w
  const y = plus ? Math.max(762 - h / 2, n >= 6 ? 716 : 0) : 820 - h
  return [x, y, w, h]
}

export function starLayout(count) {
  if (count <= 0) return null
  if (count === 1) return { width: 450, height: 479, gap: 0, top: 258, columns: 1 }
  if (count === 2) return { width: 400, height: 426, gap: 38, top: 290, columns: 2 }
  if (count === 3) return { width: 326, height: 348, gap: 30, top: 329, columns: 3 }
  if (count === 4) return { width: 270, height: 289, gap: 18, top: 347, columns: 4 }
  const columns = Math.ceil(count / 2)
  const width = Math.min(count === 5 ? 254 : 218, (1110 - (columns - 1) * 24) / columns)
  return { width, height: width * 272 / 254, gap: 50, top: 223, columns, twoRows: true }
}

function drawCardText(ctx, text, x, y, width, fontSize, weight = 400) {
  const lines = String(text || '').split('\n')
  ctx.save()
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#080808'
  let size = fontSize
  do {
    ctx.font = `${weight} ${size}px 'Noto Sans JP', 'Noto Sans SC', sans-serif`
    if (lines.every(line => ctx.measureText(line).width <= width)) break
    size -= 0.5
  } while (size > 6)
  lines.forEach((line, i) => ctx.fillText(line, x, y + (i - (lines.length - 1) / 2) * size * 1.05))
  ctx.restore()
}

export function drawPaperSongCard(ctx, song, x, y, w, h, air = false) {
  ctx.save()
  ctx.shadowColor = air ? 'rgba(48, 57, 63, .45)' : 'rgba(65, 48, 23, .5)'
  ctx.shadowBlur = 3
  ctx.shadowOffsetX = 4
  ctx.shadowOffsetY = 5
  const paper = ctx.createLinearGradient(0, y, 0, y + h)
  paper.addColorStop(0, air ? '#f4f3de' : '#ffffff')
  paper.addColorStop(1, air ? '#ffffff' : '#fffde7')
  ctx.fillStyle = paper
  ctx.fillRect(x, y, w, h)
  ctx.restore()
  ctx.strokeStyle = air ? '#f9f9f3' : '#d5b765'
  ctx.lineWidth = 1.5
  ctx.strokeRect(x, y, w, h)
  const side = w * 0.758
  const ax = x + (w - side) / 2, ay = y + h * 0.061
  if (air) {
    const matte = w * 0.011
    ctx.fillStyle = '#fff'
    ctx.fillRect(ax - matte, ay - matte, side + matte * 2, side + matte * 2)
  }
  ctx.fillStyle = '#858585'
  ctx.fillRect(ax, ay, side, side)
  if (song.artImg) {
    ctx.save()
    ctx.beginPath()
    ctx.rect(ax, ay, side, side)
    ctx.clip()
    const scale = Math.max(side / song.artImg.width, side / song.artImg.height)
    const dw = song.artImg.width * scale, dh = song.artImg.height * scale
    ctx.drawImage(song.artImg, ax + (side - dw) / 2, ay + (side - dh) / 2, dw, dh)
    ctx.restore()
  }
  drawCardText(ctx, song.name, x + w / 2, y + h * 0.847, w * 0.95, w * (air ? 0.068 : 0.064), air ? 700 : 400)
  ctx.strokeStyle = air ? '#b7b8b3' : '#6f6440'
  ctx.lineWidth = Math.max(0.7, w * 0.0026)
  ctx.beginPath()
  ctx.moveTo(x + w * 0.097, y + h * 0.889)
  ctx.lineTo(x + w * 0.903, y + h * 0.889)
  ctx.stroke()
  drawCardText(ctx, song.artist, x + w / 2, y + h * 0.948, w * 0.94, w * (air ? 0.046 : 0.053), air ? 700 : 400)
}

export function renderStar(ctx, state, imgs, ver) {
  ctx.clearRect(0, 0, STAR_SIZE.width, STAR_SIZE.height)
  const bg = imgs.bgs[ver.key]
  // 等比铺满，避免生成素材的尺寸取整造成图案纵向拉伸。
  const scale = Math.max(STAR_SIZE.width / bg.width, STAR_SIZE.height / bg.height)
  ctx.drawImage(bg, 0, 0, bg.width * scale, bg.height * scale)
  drawTitle(ctx, state.title, ver.starPlus)
  const ribbon = imgs.ribbons?.[ver.key]
  if (ribbon) ctx.drawImage(ribbon, 0, 0)
  if (imgs.logoSega) ctx.drawImage(imgs.logoSega, 1048, 16, 126, 42)
  const songs = (state.songs || []).slice(0, 9)
  const layout = starLayout(songs.length)
  if (layout) {
    const row = (list, y) => {
      const gap = list.length > 1 ? Math.min(layout.gap, (1130 - list.length * layout.width) / (list.length - 1)) : 0
      let x = (1190 - list.length * layout.width - (list.length - 1) * gap) / 2
      for (const song of list) {
        drawPaperSongCard(ctx, song, x, y, layout.width, layout.height)
        x += layout.width + gap
      }
    }
    row(songs.slice(0, layout.columns), layout.top)
    if (layout.twoRows) row(songs.slice(layout.columns), layout.top + layout.height + 15)
  }
  const logo = imgs.logos?.[ver.key]
  if (logo) {
    const rect = starLogoRect(songs.length, ver.starPlus, logo)
    ctx.save()
    if (ver.starPlus) {
      ctx.shadowColor = 'rgba(255, 255, 243, .98)'
      ctx.shadowBlur = 22 * rect[2] / 289
      ctx.shadowOffsetX = 0
      ctx.shadowOffsetY = 0
    }
    ctx.drawImage(logo, ...rect)
    ctx.restore()
  }
  ctx.save()
  ctx.textBaseline = 'alphabetic'
  ctx.font = `500 12px ${FONT}`
  ctx.textAlign = 'left'
  ctx.fillStyle = '#080808'
  const lines = String(state.credit || '').split('\n')
  lines.forEach((line, i) => ctx.fillText(line, 15, 827 - (lines.length - 1 - i) * 16))
  ctx.restore()
}
