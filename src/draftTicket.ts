export interface DraftKeepsake {
  playerName: string
  recipientName: string
  recipientHint?: string
  budget?: string
  date?: string
  code: string
}

function wrapText(
  c: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const words = text.split(/\s+/)
  const lines: string[] = []
  let line = ''
  for (const word of words) {
    const test = line ? line + ' ' + word : word
    if (c.measureText(test).width > maxWidth && line) {
      lines.push(line)
      line = word
    } else {
      line = test
    }
  }
  if (line) lines.push(line)
  return lines.slice(0, 3)
}

export function downloadDraftTicket(ticket: DraftKeepsake) {
  const W = 1200,
    H = 760
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const c = canvas.getContext('2d')
  if (!c) return

  // Midnight emerald background
  const bg = c.createLinearGradient(0, 0, W, H)
  bg.addColorStop(0, '#0c2724')
  bg.addColorStop(0.55, '#133a35')
  bg.addColorStop(1, '#091f1d')
  c.fillStyle = bg
  c.fillRect(0, 0, W, H)

  // Warm ambient glow behind ticket
  const glow = c.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, 520)
  glow.addColorStop(0, 'rgba(235, 193, 114, 0.25)')
  glow.addColorStop(1, 'rgba(235, 193, 114, 0)')
  c.fillStyle = glow
  c.fillRect(0, 0, W, H)

  // Gold stars in background
  c.fillStyle = 'rgba(244, 217, 152, 0.45)'
  for (let i = 0; i < 42; i++) {
    const x = (i * 197 + 41) % W
    const y = (i * 113 + 29) % H
    c.beginPath()
    c.arc(x, y, i % 4 === 0 ? 2.2 : 1.2, 0, Math.PI * 2)
    c.fill()
  }

  // Main parchment ticket card
  const tx = 70,
    ty = 64,
    tw = W - 140,
    th = H - 128
  c.save()
  c.shadowColor = 'rgba(0, 0, 0, 0.45)'
  c.shadowBlur = 38
  c.shadowOffsetY = 18
  const paper = c.createLinearGradient(tx, ty, tx + tw, ty + th)
  paper.addColorStop(0, '#fdf6e6')
  paper.addColorStop(0.5, '#f8edd4')
  paper.addColorStop(1, '#efe0be')
  c.fillStyle = paper
  c.beginPath()
  c.roundRect(tx, ty, tw, th, 14)
  c.fill()
  c.restore()

  // Ticket side notches
  c.fillStyle = '#0f302c'
  for (const nx of [tx, tx + tw]) {
    c.beginPath()
    c.arc(nx, ty + th / 2, 24, 0, Math.PI * 2)
    c.fill()
  }

  // Double gold filigree border
  c.strokeStyle = '#c59b52'
  c.lineWidth = 3
  c.strokeRect(tx + 22, ty + 22, tw - 44, th - 44)
  c.strokeStyle = 'rgba(150, 51, 67, 0.4)'
  c.lineWidth = 1.5
  c.strokeRect(tx + 32, ty + 32, tw - 64, th - 64)

  // Festive top ribbon stripe
  c.fillStyle = '#963343'
  c.fillRect(tx + 22, ty + 22, tw - 44, 10)

  // Eyebrow
  c.textAlign = 'center'
  c.fillStyle = '#963343'
  c.font = '600 18px monospace'
  c.fillText(
    '✦  OFFICIAL SECRET SANTA DRAFT  ·  ROOM ' + ticket.code + '  ✦',
    W / 2,
    ty + 86,
  )

  // Player subtitle
  c.fillStyle = '#47574c'
  c.font = 'italic 28px Georgia, serif'
  c.fillText(
    'Sealed assignment for ' + ticket.playerName + ' — You are gifting:',
    W / 2,
    ty + 150,
  )

  // Recipient name centerpiece
  c.fillStyle = '#143830'
  c.font = 'italic 96px Georgia, serif'
  c.fillText(ticket.recipientName, W / 2, ty + 274, tw - 140)

  // Gold ornamental rule
  const ruleGrad = c.createLinearGradient(W / 2 - 220, 0, W / 2 + 220, 0)
  ruleGrad.addColorStop(0, 'rgba(197, 155, 82, 0)')
  ruleGrad.addColorStop(0.5, '#c59b52')
  ruleGrad.addColorStop(1, 'rgba(197, 155, 82, 0)')
  c.fillStyle = ruleGrad
  c.fillRect(W / 2 - 220, ty + 306, 440, 3)

  // Wishlist hint
  c.fillStyle = '#5a4d3a'
  c.font = 'italic 28px Georgia, serif'
  const hintText = ticket.recipientHint
    ? '“' + ticket.recipientHint + '”'
    : 'Surprise them with something thoughtful this Christmas.'
  const lines = wrapText(c, hintText, tw - 220)
  lines.forEach((line, idx) => {
    c.fillText(line, W / 2, ty + 368 + idx * 38)
  })

  // Footer details & wax badge
  const metaParts: string[] = []
  if (ticket.budget) metaParts.push('BUDGET: ' + ticket.budget)
  if (ticket.date) metaParts.push('EXCHANGE: ' + ticket.date)
  metaParts.push('3/3 STAMPS COLLECTED')

  c.fillStyle = '#173f34'
  c.font = '600 17px monospace'
  c.fillText(metaParts.join('   ·   '), W / 2, ty + th - 66)

  // Crimson wax seal emblem on right corner
  const sx = tx + tw - 96,
    sy = ty + th - 96
  c.fillStyle = '#963343'
  c.beginPath()
  c.arc(sx, sy, 42, 0, Math.PI * 2)
  c.fill()
  c.strokeStyle = '#e5bd73'
  c.lineWidth = 3
  c.beginPath()
  c.arc(sx, sy, 33, 0, Math.PI * 2)
  c.stroke()
  c.fillStyle = '#fae6b8'
  c.font = 'bold 28px Georgia, serif'
  c.fillText('✶', sx, sy + 10)

  const link = document.createElement('a')
  link.download =
    'secret-santa-draft-' +
    ticket.recipientName.toLowerCase().replace(/[^a-z0-9]+/g, '-') +
    '.png'
  link.href = canvas.toDataURL('image/png')
  link.click()
}
