// Sides run clockwise from north. Tiles connect exactly two sides.
export type Side = 0 | 1 | 2 | 3
export type PuzzleStage = 'rail' | 'bells' | 'dial'
export interface Tile {
  cell: number
  sides: [Side, Side]
  switchIndex: number
}
export const notches = 6
export const trackSize = 72
export const origin = { x: 72, y: 60 }

export function railway(seed: number): Tile[] {
  const flip = seed % 2 === 1
  const route: [number, Side, Side][] = [
    [4, 3, 0],
    [0, 2, 1],
    [1, 3, 2],
    [5, 0, 2],
    [9, 0, 1],
    [10, 3, 0],
    [6, 2, 1],
    [7, 3, 1],
  ]
  const switches = seed % 4 < 2 ? [1, 9, 6] : [4, 1, 10]
  const reflect = (side: Side): Side =>
    flip && side % 2 === 0 ? (((side + 2) % 4) as Side) : side
  return route.map(([cell, a, b]) => ({
    cell: flip ? (2 - Math.floor(cell / 4)) * 4 + (cell % 4) : cell,
    sides: [reflect(a), reflect(b)],
    switchIndex: switches.indexOf(cell),
  }))
}
export function initialTrack(seed: number) {
  return [0, 1, 2].map((i) => 1 + ((seed >> (i * 2)) % 3))
}
export function trackSides(t: Tile, turns: number[]): [Side, Side] {
  const rotation = t.switchIndex < 0 ? 0 : turns[t.switchIndex]
  return t.sides.map((s) => (s + rotation) % 4) as [Side, Side]
}
export function validTurns(input: unknown, max: number): input is number[] {
  return (
    Array.isArray(input) &&
    input.length === 3 &&
    input.every((n) => Number.isInteger(n) && n >= 0 && n < max)
  )
}
export function cellCenter(cell: number) {
  return {
    x: origin.x + ((cell % 4) + 0.5) * trackSize,
    y: origin.y + (Math.floor(cell / 4) + 0.5) * trackSize,
  }
}
export const neighbors = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
] as const
export function railPoint(cell: number, side: Side) {
  const c = cellCenter(cell)
  return [
    c.x + (neighbors[side][0] * trackSize) / 2,
    c.y + (neighbors[side][1] * trackSize) / 2,
  ]
}
export function segment(cell: number, a: Side, b: Side) {
  const p = railPoint(cell, b),
    c = cellCenter(cell)
  return (a + 2) % 4 === b
    ? 'L ' + p.join(' ')
    : 'Q ' + c.x + ' ' + c.y + ' ' + p.join(' ')
}
export function traceTrain(seed: number, turns: number[]) {
  const tiles = railway(seed)
  let cell = 4,
    enter: Side = 3,
    path = 'M 24 168 L 72 168'
  const visited = new Set<number>()
  while (!visited.has(cell)) {
    visited.add(cell)
    const tile = tiles.find((t) => t.cell === cell)
    if (!tile) break
    const [a, b] = trackSides(tile, turns)
    if (a !== enter && b !== enter) break
    const leave = a === enter ? b : a
    path += ' ' + segment(cell, enter, leave)
    if (cell === 7 && leave === 1)
      return { arrived: true, path: path + ' L 405 168' }
    const col = (cell % 4) + neighbors[leave][0],
      row = Math.floor(cell / 4) + neighbors[leave][1]
    if (col < 0 || col > 3 || row < 0 || row > 2) break
    cell = row * 4 + col
    enter = ((leave + 2) % 4) as Side
  }
  return { arrived: false, path }
}
export function startingGears(seed: number) {
  return [0, 1, 2].map((i) => 1 + ((seed >> (i * 2)) % 5))
}
export function gearPositions(seed: number, turns: number[]) {
  const start = startingGears(seed)
  return start.map((value, i) => value + turns[i] - (i ? turns[i - 1] : 0))
}
export function aligned(seed: number, turns: number[]) {
  return gearPositions(seed, turns).every((n) => n % notches === 0)
}
export function solutionGears(seed: number) {
  const turns: number[] = []
  for (let i = 0; i < 3; i++)
    turns.push(
      ((i ? turns[i - 1] : 0) + 12 - (1 + ((seed >> (i * 2)) % 5))) % notches,
    )
  return turns
}

export function bellMelody(seed: number) {
  const first = seed % 3
  const second = (first + 1 + ((seed >> 2) % 2)) % 3
  const third = 3 - first - second
  return [first, second, third, seed & 1 ? first : second]
}
