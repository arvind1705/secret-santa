import type { RoomView } from './game'

// Draw only the public crew manifest in the shareable newspaper.
export function downloadPoster(room: RoomView) {
  const canvas = document.createElement('canvas')
  canvas.width = 1000
  canvas.height = 1050
  const c = canvas.getContext('2d')
  if (!c) return
  c.fillStyle = '#dedcc8'
  c.fillRect(0, 0, 1000, 1050)
  c.fillStyle = '#23251e'
  c.font = '22px monospace'
  c.fillText('SPECIAL EDITION   /   OPERATION ' + room.code, 60, 82)
  c.font = 'bold 83px Georgia'
  c.fillText('The North Pole Post', 60, 182, 880)
  c.fillRect(60, 204, 880, 5)
  c.fillStyle = '#924630'
  c.font = 'bold 26px monospace'
  c.fillText('BREAKING NEWS', 60, 270)
  c.fillStyle = '#23251e'
  c.font = 'bold 56px Georgia'
  c.fillText('Ten suspects steal Christmas list.', 60, 359, 880)
  c.fillText('Leave all valuables behind.', 60, 428, 880)
  c.font = '21px monospace'
  c.fillText('THE CREW BEHIND THE HEIST', 60, 535)
  room.crew.forEach((p, i) => {
    const x = 60 + (i % 2) * 450,
      y = 608 + Math.floor(i / 2) * 70
    c.font = '19px monospace'
    c.fillStyle = '#77796b'
    c.fillText(String(i + 1).padStart(2, '0'), x, y)
    c.fillStyle = '#292c22'
    c.font = 'bold 26px Georgia'
    c.fillText(p.alias, x + 43, y, 367)
  })
  c.fillStyle = '#23251e'
  c.fillRect(60, 955, 880, 2)
  c.font = '18px monospace'
  c.fillText('NORTH POLE OPERATIONS   //   CASE CLOSED', 60, 1002)
  const link = document.createElement('a')
  link.download = 'north-pole-post-' + room.code + '.png'
  link.href = canvas.toDataURL('image/png')
  link.click()
}
