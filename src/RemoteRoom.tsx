import { useEffect, useRef, useState } from 'react'
import {
  BellRing,
  Check,
  Copy,
  Gift,
  KeyRound,
  Mail,
  Snowflake,
  TrainFront,
} from 'lucide-react'
import type { RoomView } from './game'
import { inviteUrl } from './invite'
import { tone } from './audio'
import WinterVault from './WinterVault'

import BellPuzzle from './BellPuzzle'
import ParcelRailway from './ParcelRailway'
import ClockworkLock from './ClockworkLock'
import './puzzles.css'

const stops = [
  { stage: 'rail', name: 'Railway', icon: TrainFront },
  { stage: 'bells', name: 'Bell tower', icon: BellRing },
  { stage: 'dial', name: 'Vault', icon: KeyRound },
] as const

function PostageStamps({ step }: { step: number }) {
  return (
    <ol className="journey-steps postage-stamps" aria-label="Puzzle progress">
      {stops.map(({ name, icon: Icon }, i) => (
        <li
          key={name}
          aria-current={i === step ? 'step' : undefined}
          className={i < step ? 'complete' : ''}
        >
          <span className="stamp-art" aria-hidden="true">
            <Icon strokeWidth={1.65} />
            {i < step && <Check className="stamp-check" />}
          </span>
          <span>
            {name}
            {i < step && <span className="sr-note"> completed</span>}
          </span>
        </li>
      ))}
    </ol>
  )
}

export default function RemoteRoom({
  room,
  action,
  sound,
  practice = false,
}: {
  room: RoomView
  action: (body: unknown) => Promise<void>
  sound: boolean
  practice?: boolean
}) {
  const [opened, setOpened] = useState(false),
    [unsealing, setUnsealing] = useState(false)
  const [copied, setCopied] = useState(''),
    [manualLink, setManualLink] = useState(''),
    [hint, setHint] = useState(room.myHint || ''),
    [saved, setSaved] = useState(false),
    [error, setError] = useState('')

  const player = room.crew.find((p) => p.id === room.me)
  const chapter = room.recipient ? 'letter' : room.puzzle?.stage
  const previous = useRef(chapter)
  const page = useRef<HTMLElement>(null)
  useEffect(() => {
    if (previous.current === chapter) return
    previous.current = chapter
    const heading = page.current?.querySelector<HTMLElement>('h2')
    if (heading) {
      heading.tabIndex = -1
      heading.focus({ preventScroll: true })
      window.scrollTo(0, 0)
    }
  }, [chapter])
  useEffect(() => {
    if (sound && opened) {
      ;[392, 494, 587, 784].forEach((n, i) => tone(n, 0.55, i * 0.14, 'sine'))
    }
  }, [opened, sound])
  useEffect(() => {
    if (!unsealing) return
    const timer = window.setTimeout(
      () => setOpened(true),
      matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 640,
    )
    return () => clearTimeout(timer)
  }, [unsealing])
  async function copy(id: string, pass: string) {
    const url = inviteUrl(room.code, pass)
    try {
      await navigator.clipboard.writeText(url)
      setCopied(id)
      setManualLink('')
    } catch {
      setManualLink(url)
    }
  }
  if (room.host) {
    const invites = room.invites ?? [],
      count = invites.filter((p) => p.unlocked).length
    return (
      <section className="remote-page">
        <div className="remote-heading">
          <span className="post-eyebrow">The host’s desk</span>
          <h1>
            Your Christmas <em>postbag.</em>
          </h1>
          <p>
            Send each person the link beside their name in a private message.
            They can open it whenever they like.
          </p>
        </div>
        <div className="post-layout">
          <section className="letter-sheet">
            <div className="letter-title">
              <Mail />
              <h2>Outgoing invitations</h2>
            </div>
            <p className="post-count" aria-live="polite">
              {count} of {invites.length} vaults opened
            </p>
            {invites.map((p) => (
              <div className="post-row" key={p.id}>
                <div>
                  <strong>{p.name}</strong>
                  <small>
                    {p.unlocked ? 'Vault opened' : 'Sealed invitation'}
                  </small>
                </div>
                <button
                  className="secondary"
                  onClick={() => copy(p.id, p.pass)}
                  aria-label={'Copy invitation for ' + p.name}
                >
                  {copied === p.id ? <Check size={15} /> : <Copy size={15} />}{' '}
                  {copied === p.id ? 'Copied' : 'Copy link'}
                </button>
              </div>
            ))}
            {manualLink && (
              <label className="copy-fallback">
                Select and copy the personal invitation
                <input
                  readOnly
                  value={manualLink}
                  onFocus={(e) => e.target.select()}
                />
              </label>
            )}
          </section>
          <WinterVault preview />
        </div>
      </section>
    )
  }
  const step = stops.findIndex((stop) => stop.stage === chapter)
  return (
    <section
      ref={page}
      className={
        'remote-page player-journey ' + (room.recipient ? 'has-letter' : '')
      }
    >
      {!room.recipient && room.puzzle ? (
        <>
          <div className="journey-header">
            <span>
              {practice ? 'Practice run' : player?.name + '’s invitation'}
            </span>
            <strong>Puzzle {step + 1} of 3</strong>
          </div>
          <PostageStamps step={step} />
          {chapter === 'rail' ? (
            <ParcelRailway
              seed={room.puzzle.seed}
              sound={sound}
              deliver={(turns) => action({ type: 'route', turns })}
            />
          ) : chapter === 'bells' ? (
            <BellPuzzle
              seed={room.puzzle.seed}
              sound={sound}
              deliver={(notes) => action({ type: 'bells', notes })}
            />
          ) : (
            <ClockworkLock
              seed={room.puzzle.seed}
              sound={sound}
              unlock={(turns) => action({ type: 'crack', turns })}
            />
          )}
        </>
      ) : (
        <div className="post-layout player-layout">
          <WinterVault open />
          <section className="letter-sheet private-letter">
            <PostageStamps step={stops.length} />
            {!opened || !room.recipient ? (
              <>
                <div className="letter-title">
                  <Mail />
                  <h2>A letter for {player?.name}</h2>
                </div>
                <p>
                  All three puzzles are complete. Break the seal to meet your
                  recipient.
                </p>
                <button
                  className={'wax-envelope' + (unsealing ? ' unsealing' : '')}
                  disabled={unsealing}
                  onClick={() => setUnsealing(true)}
                >
                  <span className="flap" />
                  <span className="seal">
                    <Snowflake />
                  </span>
                  <span className="wax-label">Break the seal</span>
                </button>
              </>
            ) : (
              <div className="unfold festive-letter">
                <div className="letter-sparks" aria-hidden="true">
                  {Array.from({ length: 20 }, (_, i) => (
                    <i
                      key={i}
                      style={{
                        left: ((i * 37) % 100) + '%',
                        animationDelay: (i % 5) * 0.08 + 's',
                        color: i % 3 === 0 ? '#a43741' : '#b88a3d',
                      }}
                    >
                      ✦
                    </i>
                  ))}
                </div>
                <span className="post-eyebrow">From Santa’s private list</span>
                <h2>
                  You’re gifting <em>{room.recipient.name}.</em>
                </h2>
                {room.recipient.hint ? (
                  <blockquote>“{room.recipient.hint}”</blockquote>
                ) : (
                  <p>Your recipient can leave you a gift hint here.</p>
                )}
                {room.budget && (
                  <p>
                    <b>Gift budget</b> · {room.budget}
                  </p>
                )}
                {room.date && (
                  <p>
                    <b>Exchange date</b> · {room.date}
                  </p>
                )}
                <p className="post-count">
                  Your invitation will bring you back to this letter.
                </p>
              </div>
            )}
          </section>
        </div>
      )}
      {error && (
        <p role="alert" className="remote-error">
          {error}
        </p>
      )}
      {!practice && room.recipient && (
        <details className="hint-box">
          <summary>
            <Gift size={19} /> Leave a hint for your own Santa
          </summary>
          <form
            onSubmit={async (e) => {
              e.preventDefault()
              setSaved(false)
              try {
                await action({ type: 'hint', hint })
                setSaved(true)
              } catch (e) {
                setError((e as Error).message)
              }
            }}
          >
            <label>
              Your gift hint
              <input
                maxLength={160}
                value={hint}
                onChange={(e) => {
                  setHint(e.target.value)
                  setError('')
                  setSaved(false)
                }}
                placeholder="I love coffee, old maps, and…"
              />
            </label>
            <button className="secondary">
              {saved ? 'Hint saved' : 'Save hint'}
            </button>
          </form>
        </details>
      )}
    </section>
  )
}
