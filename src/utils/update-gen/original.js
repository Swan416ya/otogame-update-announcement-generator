import { STAR_SIZE } from './star'

export const ORIGINAL_FRAME_COLORS = ['#56b7c8', '#df568b', '#e3a915', '#715191', '#289c69', '#e95a55', '#4777c4', '#7b8390']
const FONT = "'NewRodin', 'UDShinGo SC', 'Noto Sans JP', 'Noto Sans SC', sans-serif"

export function originalFrameColor(song, index) {
  return /^#[\da-f]{6}$/i.test(song.frameColor || '') ? song.frameColor : ORIGINAL_FRAME_COLORS[index % ORIGINAL_FRAME_COLORS.length]
}

function drawTitle(ctx, title) {
  const text = String(title || '').replace(/\s+/g, ' ').trim()
  const glyphs = []
  const font = (size, digit) => `900 ${size}px ${digit ? FONT : "'UDShinGo SC', 'NewRodin', 'Noto Sans JP', 'Noto Sans SC', sans-serif"}`
  let width = 0
  let inkLeft = Infinity
  let inkRight = 0
  ctx.save()
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  for (const ch of text) {
    const digit = /[0-9]/.test(ch)
    // 官图的日期汉字小于「楽曲追加」：分别控制，避免整行等字号挤压。
    const size = digit ? 101 : ch === '月' ? 83 : ch === '日' ? 79 : /[!！]/.test(ch) ? 98 : 94
    ctx.font = font(size, digit)
    const metrics = ctx.measureText(ch)
    glyphs.push({ ch, size, digit, x: width, baseline: digit ? 169 : ch === '日' ? 168 : 170 })
    if (ch !== ' ') {
      inkLeft = Math.min(inkLeft, width - metrics.actualBoundingBoxLeft)
      inkRight = Math.max(inkRight, width + metrics.actualBoundingBoxRight)
    }
    width += metrics.width + 3
  }
  if (!Number.isFinite(inkLeft)) { ctx.restore(); return }
  // 用实际笔画边界居中，全角感叹号的尾部空白不能计入标题宽度。
  const scale = Math.min(1, 734 / Math.max(inkRight - inkLeft, 1))
  ctx.translate(591 - ((inkLeft + inkRight) / 2) * scale, 0)
  ctx.scale(scale, 1)
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  ctx.lineJoin = 'miter'
  ctx.miterLimit = 2
  const paint = (color, lineWidth = 0) => {
    ctx.strokeStyle = ctx.fillStyle = color
    ctx.lineWidth = lineWidth
    for (const { ch, size, digit, x, baseline } of glyphs) {
      ctx.font = font(size, digit)
      if (lineWidth) ctx.strokeText(ch, x, baseline)
      else ctx.fillText(ch, x, baseline)
    }
  }
  ctx.shadowColor = 'rgba(48, 46, 42, .28)'
  ctx.shadowOffsetX = 6
  ctx.shadowOffsetY = 8
  ctx.shadowBlur = 0
  paint('#fffef6', 26)
  ctx.shadowColor = 'transparent'
  paint('#18234d', 16)
  // 深藏青粗边内是青绿 / 紫蓝的细过渡，不是醒目的白色隔线。
  const rim = ctx.createLinearGradient(0, 85, 0, 177)
  rim.addColorStop(0, '#4f8069')
  rim.addColorStop(0.45, '#69546d')
  rim.addColorStop(1, '#46758d')
  paint(rim, 6)
  const red = ctx.createLinearGradient(0, 80, 0, 173)
  red.addColorStop(0, '#cc5837')
  red.addColorStop(0.6, '#ce3851')
  red.addColorStop(1, '#b52b68')
  paint(red, 4)
  const white = ctx.createLinearGradient(0, 80, 0, 174)
  white.addColorStop(0, '#eaf6f4')
  white.addColorStop(0.18, '#ffffff')
  white.addColorStop(0.46, '#ffffff')
  white.addColorStop(0.48, '#f2f7f8')
  white.addColorStop(0.63, '#fff8fb')
  white.addColorStop(0.68, '#ffffff')
  white.addColorStop(0.87, '#ffffff')
  white.addColorStop(1, '#edf5f9')
  paint(white)
  ctx.restore()
}

export function originalLayout(count) {
  if (!count) return null
  if (count === 1) return { width: 450, height: 473, top: 258, gap: 0, columns: 1 }
  if (count === 2) return { width: 400, height: 420, top: 288, gap: 28, columns: 2 }
  if (count === 3) return { width: 326, height: 343, top: 315, gap: 24, columns: 3 }
  if (count === 4) return { width: 264, height: 278, top: 337, gap: 18, columns: 4 }
  const columns = Math.ceil(count / 2)
  const width = count === 5 ? 254 : Math.min(218, (1120 - (columns - 1) * 22) / columns)
  return { width, height: width * 267 / 254, top: 227, gap: 22, columns, twoRows: true }
}

function cardText(ctx, text, x, y, maxWidth, fontSize) {
  const lines = String(text || '').split('\n').slice(0, 2)
  ctx.save()
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  let size = fontSize
  do {
    ctx.font = `700 ${size}px 'Noto Sans JP', 'Noto Sans SC', sans-serif`
    if (lines.every(line => ctx.measureText(line).width <= maxWidth)) break
    size -= 0.5
  } while (size > 6)
  ctx.fillStyle = '#080808'
  lines.forEach((line, i) => ctx.fillText(line, x, y + (i - (lines.length - 1) / 2) * size * 1.05))
  ctx.restore()
}

function drawCard(ctx, song, index, x, y, w, h) {
  const color = originalFrameColor(song, index)
  const outline = () => {
    ctx.beginPath()
    ctx.roundRect(x, y, w, h, w * 0.07)
  }
  ctx.save()
  ctx.fillStyle = '#fff'
  ctx.shadowColor = 'rgba(68, 56, 41, .35)'
  ctx.shadowOffsetX = 7
  ctx.shadowOffsetY = 8
  ctx.shadowBlur = 0.5
  outline()
  ctx.fill()
  ctx.restore()
  ctx.save()
  outline()
  ctx.clip()
  const wash = ctx.createLinearGradient(x, y + h * 0.5, x + w, y + h)
  wash.addColorStop(0, '#e4e9f1')
  wash.addColorStop(1, '#ffffff')
  ctx.fillStyle = wash
  ctx.beginPath()
  ctx.moveTo(x, y + h * 0.77)
  ctx.lineTo(x + w, y + h * 0.3)
  ctx.lineTo(x + w, y + h)
  ctx.lineTo(x, y + h)
  ctx.closePath()
  ctx.fill()
  ctx.restore()
  outline()
  ctx.strokeStyle = color
  ctx.lineWidth = w * 0.006
  ctx.stroke()
  const side = w * 0.78
  const ax = x + (w - side) / 2, ay = y + h * 0.052
  ctx.fillStyle = '#fff'
  ctx.fillRect(ax - 2, ay - 2, side + 4, side + 4)
  ctx.save()
  ctx.beginPath()
  ctx.rect(ax, ay, side, side)
  ctx.clip()
  ctx.fillStyle = '#888'
  ctx.fillRect(ax, ay, side, side)
  if (song.artImg) {
    const scale = Math.max(side / song.artImg.width, side / song.artImg.height)
    const dw = song.artImg.width * scale, dh = song.artImg.height * scale
    ctx.drawImage(song.artImg, ax + (side - dw) / 2, ay + (side - dh) / 2, dw, dh)
  }
  ctx.restore()
  ctx.strokeStyle = color
  ctx.lineWidth = w * 0.006
  ctx.strokeRect(ax, ay, side, side)
  cardText(ctx, song.name, x + w / 2, y + h * 0.854, w * 0.95, w * 0.066)
  ctx.beginPath()
  ctx.moveTo(x + w * 0.055, y + h * 0.903)
  ctx.lineTo(x + w * 0.945, y + h * 0.903)
  ctx.stroke()
  cardText(ctx, song.artist, x + w / 2, y + h * 0.95, w * 0.94, w * 0.044)
}

export function renderOriginal(ctx, state, imgs, ver) {
  ctx.clearRect(0, 0, STAR_SIZE.width, STAR_SIZE.height)
  const bg = imgs.bgs[ver.key]
  const scale = Math.max(STAR_SIZE.width / bg.width, STAR_SIZE.height / bg.height)
  ctx.drawImage(bg, 0, 0, bg.width * scale, bg.height * scale)
  drawTitle(ctx, state.title)
  const ribbon = imgs.ribbons?.[ver.key]
  if (ribbon) ctx.drawImage(ribbon, 0, 0)
  if (imgs.logoSega) ctx.drawImage(imgs.logoSega, 1048, 16, 126, 42)
  const songs = (state.songs || []).slice(0, 9)
  const layout = originalLayout(songs.length)
  if (layout) {
    const row = (list, firstIndex, y) => {
      let x = (1190 - list.length * layout.width - (list.length - 1) * layout.gap) / 2
      list.forEach((song, i) => {
        drawCard(ctx, song, firstIndex + i, x, y, layout.width, layout.height)
        x += layout.width + layout.gap
      })
    }
    row(songs.slice(0, layout.columns), 0, layout.top)
    if (layout.twoRows) row(songs.slice(layout.columns), layout.columns, layout.top + layout.height + 12)
  }
  const variant = state.originalLogoVariant === 'base' ? 'base' : 'plus'
  const logo = imgs.logosOriginal?.[variant]
  if (logo) {
    const w = songs.length >= 6 ? 196 : 220
    const h = w * logo.height / logo.width
    ctx.drawImage(logo, 1175 - w, 824 - h, w, h)
  }
  ctx.save()
  ctx.font = `500 11px ${FONT}`
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = '#080808'
  const lines = String(state.credit || '').split('\n')
  lines.forEach((line, i) => ctx.fillText(line, 15, 827 - (lines.length - 1 - i) * 15))
  ctx.restore()
}
