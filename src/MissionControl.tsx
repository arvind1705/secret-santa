import { useRef, useState } from 'react'
import {
  Bell,
  CandyCane,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleDot,
  Disc3,
  DoorOpen,
  Gift,
  Leaf,
  Music2,
  Radio,
  Snowflake,
  Star,
  TreePine,
} from 'lucide-react'
import { jobs } from './game'

interface Props {
  job: number
  step: number
  busy: boolean
  solve: (n: number) => void
}
const seals = [Gift, Leaf, Star, Bell]
const wireIcons = [CandyCane, CircleDot, Snowflake, TreePine]
export default function MissionControl({ job, step, busy, solve }: Props) {
  const [choice, setChoice] = useState<number | null>(null)
  const options = jobs[job].options
  const start = useRef<{ y: number; id: number } | null>(null)
  const swiped = useRef(false)
  const dial = choice ?? 0
  if (job === 3)
    return (
      <div className="dial-box">
        <span className="micro">TUMBLER {step + 1} / 3</span>
        <div className="dial-controls">
          <button
            className="icon-btn"
            aria-label="Turn dial left"
            onClick={() => setChoice((dial + 3) % 4)}
          >
            <ChevronLeft />
          </button>
          <div className="dial-face">
            <div
              className="dial-ticks"
              style={{ transform: 'rotate(' + dial * 90 + 'deg)' }}
            />
            <strong>{options[dial]}</strong>
          </div>
          <button
            className="icon-btn"
            aria-label="Turn dial right"
            onClick={() => setChoice((dial + 1) % 4)}
          >
            <ChevronRight />
          </button>
        </div>
        <button
          className="primary full"
          disabled={busy}
          onClick={() => solve(dial)}
        >
          <Check size={16} />
          Set this stop
        </button>
      </div>
    )
  if (job === 1)
    return (
      <div className="wires">
        {options.map((label, n) => {
          const Icon = wireIcons[n]
          return (
            <button
              key={label}
              className="wire"
              disabled={busy}
              onClick={() => solve(n)}
            >
              <Icon size={18} />
              <span>{label}</span>
              <i className={'wire-' + n} />
            </button>
          )
        })}
      </div>
    )
  if (job === 0 || job === 2)
    return (
      <div className="choices">
        {options.map((label, n) => {
          const Icon = job === 0 ? DoorOpen : Disc3
          return (
            <button
              className="secondary tile"
              key={label}
              disabled={busy}
              onClick={() => solve(n)}
            >
              <Icon size={24} />
              {label}
            </button>
          )
        })}
      </div>
    )
  return (
    <>
      <div className="choices">
        {options.map((label, n) => {
          const Icon = seals[n]
          return (
            <button
              aria-pressed={choice === n}
              className={'secondary ' + (choice === n ? 'selected' : '')}
              key={label}
              disabled={busy}
              onClick={() => setChoice(n)}
            >
              <Icon size={17} />
              {label}
            </button>
          )
        })}
      </div>
      <button
        disabled={choice === null || busy}
        className="primary swipe"
        onPointerDown={(e) => {
          start.current = { y: e.clientY, id: e.pointerId }
          swiped.current = false
          e.currentTarget.setPointerCapture(e.pointerId)
        }}
        onPointerCancel={() => {
          start.current = null
        }}
        onPointerUp={(e) => {
          if (
            start.current?.id === e.pointerId &&
            choice !== null &&
            start.current.y - e.clientY > 24
          ) {
            swiped.current = true
            solve(choice)
          }
          start.current = null
        }}
        onClick={() => {
          if (!swiped.current && choice !== null) solve(choice)
          swiped.current = false
        }}
      >
        Send permit ↑ <small>swipe up or tap</small>
      </button>
    </>
  )
}
export function FeedEvent({ job }: { job: number }) {
  if (job === 4)
    return (
      <div className="permit">
        NORTH POLE MAIL<strong>APPROVED</strong>
        <small>Somehow.</small>
      </div>
    )
  const Icon = [DoorOpen, Radio, Music2, CircleDot][job]
  const message = [
    'Penguin through the door',
    'Cameras offline',
    'Guard on the dance floor',
    'Combination accepted',
  ][job]
  return (
    <div className="feed-event">
      <Icon size={22} />
      {message}
    </div>
  )
}
