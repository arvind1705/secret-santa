export const jobs = [
  {
    title: 'Guard patrol',
    reader: 'Lookout',
    actor: 'Inside Elf',
    clue: 'Your monitor shows the safe door. Tell your partner where to send the penguin.',
    prompt: 'Send the penguin through the safe door.',
    options: ['Mailroom', 'Toy shop', 'Stables', 'Boiler room'],
  },
  {
    title: 'Camera circuit',
    reader: 'Engineer',
    actor: 'Electrician',
    clue: 'Read the wiring diagram. Describe the wire your partner needs to cut.',
    prompt: 'Cut the wire your engineer describes.',
    options: ['Candy stripes', 'Gingerbread men', 'Snowflakes', 'Fir trees'],
  },
  {
    title: 'Guard distraction',
    reader: 'Distraction Lead',
    actor: 'DJ',
    clue: 'You have the guard’s personnel file. Tell the DJ which song gets him dancing.',
    prompt: 'Play the guard’s favorite record.',
    options: [
      'Silent Night',
      'Jingle Bells',
      'Deck the Halls',
      'O Christmas Tree',
    ],
  },
  {
    title: 'Combination dial',
    reader: 'Accomplice',
    actor: 'Safecracker',
    clue: 'You can see the combination. Call out each stop to the safecracker.',
    prompt: 'Set the dial to the number your partner calls.',
    options: ['12', '25', '39', '48'],
  },
  {
    title: 'Delivery permit',
    reader: 'Forger',
    actor: 'Courier',
    clue: 'You have the official seal. Describe it so the courier can stamp the permit.',
    prompt: 'Pick the official seal and send the permit.',
    options: ['Reindeer', 'Holly leaf', 'Polar star', 'Sleigh'],
  },
]
export type Phase = 'lobby' | 'heist' | 'crack' | 'reveal'
export interface Crew {
  id: string
  name: string
  alias: string
  role: number
}
export interface RoomView {
  remote?: boolean
  invites?: { id: string; name: string; unlocked: boolean; pass: string }[]
  puzzle?: { seed: number; stage: import('./postPuzzles').PuzzleStage }
  signal?: number[]
  myHint?: string
  code: string
  phase: Phase
  crew: Crew[]
  budget: string
  date: string
  done: boolean[]
  held: string[]
  record?: number
  me?: string
  host: boolean
  step?: number
  clue?: string
  recipient?: { name: string; hint: string }
  draftPool?: string[]
}
export const roleName = (role: number) =>
  role % 2 === 0
    ? jobs[Math.floor(role / 2)].reader
    : jobs[Math.floor(role / 2)].actor
