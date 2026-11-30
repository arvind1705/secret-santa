import { useEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  Calendar,
  Check,
  Copy,
  Gift,
  Mail,
  MessageSquareText,
  Snowflake,
  Sparkles,
  Trees,
  Volume2,
  Wallet,
} from 'lucide-react'
import type { RoomView } from './game'
import { inviteUrl } from './invite'
import { solutionGears } from './postPuzzles'
import { activateAudio, magicSparkle } from './audio'
import { buzz } from './haptics'
import ChristmasTreeHero from './ChristmasTreeHero'
import HolidaySnow from './HolidaySnow'
import TreeLightPuzzle from './TreeLightPuzzle'
import SnowGlobeGame from './SnowGlobeGame'
import GiftUnwrapReveal from './GiftUnwrapReveal'
import './puzzles.css'

const rituals = [
  { stage: 'rail', name: 'Light the Tree', icon: Trees },
  { stage: 'bells', name: 'Snow Globe', icon: Snowflake },
  { stage: 'dial', name: 'Unwrap Gift', icon: Gift },
] as const

function OrnamentGarland({ step }: { step: number }) {
  return (
    <ol className="ornament-garland" aria-label="Christmas Eve progress">
      {rituals.map(({ name, icon: Icon }, i) => {
        const done = i < step
        const current = i === step
        return (
          <li
            key={name}
            aria-current={current ? 'step' : undefined}
            className={done ? 'complete' : current ? 'active' : ''}
          >
            <span className="garland-bauble" aria-hidden="true">
              {done ? <Check size={15} strokeWidth={2.8} /> : <Icon size={15} />}
            </span>
            <span>
              {name}
              {done && <span className="sr-note"> completed</span>}
            </span>
          </li>
        )
      })}
    </ol>
  )
}

const quickWishChips = [
  '☕ Coffee or tea lover',
  '📚 Books & journals',
  '🎧 Cool desk / tech gadgets',
  '🕯️ Scented candles & cozy decor',
  '🍫 Chocolates & gourmet snacks',
  '🪴 Plants or self-care goodies',
]

export default function RemoteRoom({
  room,
  action,
  sound,
  practice = false,
  hostToken,
}: {
  room: RoomView
  action: (body: unknown) => Promise<void>
  sound: boolean
  practice?: boolean
  hostToken?: string
}) {
  const [copiedKey, setCopiedKey] = useState(''),
    [manualLink, setManualLink] = useState(''),
    [hint, setHint] = useState(room.myHint || ''),
    [saved, setSaved] = useState(false),
    [error, setError] = useState(''),
    [welcomed, setWelcomed] = useState(
      () => practice || Boolean(room.recipient) || room.puzzle?.stage !== 'rail',
    )

  const player = room.crew.find((p) => p.id === room.me)
  const chapter = room.recipient ? 'letter' : room.puzzle?.stage
  const mountedUnlocked = useRef(Boolean(room.recipient))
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

  async function copy(
    id: string,
    name: string,
    pass: string,
    withMessage: boolean,
  ) {
    const url = inviteUrl(room.code, pass, name)
    const text = withMessage
      ? `🎄✨ *Hey ${name} — your Secret Santa draw is ready!*\n\nOpen your private link (turn *sound ON* 🔊) to play 3 quick Christmas surprises and find out *who you’re gifting* this year:\n${url}`
      : url
    try {
      await navigator.clipboard.writeText(text)
      setCopiedKey((withMessage ? 'msg:' : 'link:') + id)
      setManualLink('')
    } catch {
      setManualLink(url)
    }
  }

  if (room.host) {
    const invites = room.invites ?? [],
      count = invites.filter((p) => p.unlocked).length,
      pct = invites.length ? Math.round((count / invites.length) * 100) : 0,
      litRatio = invites.length ? Math.max(0.25, count / invites.length) : 1

    return (
      <section className="remote-page host-draft-board">
        <div className="remote-snow-layer" aria-hidden="true">
          <HolidaySnow density={44} embers />
        </div>
        <div className="remote-heading">
          <span className="post-eyebrow">
            <Sparkles size={13} /> Santa’s Christmas Draft Board · Room{' '}
            {room.code}
          </span>
          <h1>
            Presents under the <em>Christmas Tree.</em>
          </h1>
          <p>
            Every Secret Santa match is already wrapped and sealed. Send each
            friend their private link—watch the tree light up ornament by
            ornament as everyone unwraps their gift!
          </p>
          {(room.budget || room.date || hostToken) && (
            <div className="board-meta-chips">
              {room.budget && (
                <span>
                  <Wallet size={14} /> Budget: {room.budget}
                </span>
              )}
              {room.date && (
                <span>
                  <Calendar size={14} /> Exchange: {room.date}
                </span>
              )}
              {hostToken && (
                <button
                  type="button"
                  className="secondary"
                  style={{ minHeight: 32, padding: '4px 12px', fontSize: 12, borderRadius: 99, color: '#fff3d8', borderColor: '#e5be7488' }}
                  onClick={async () => {
                    const u = new URL('/', location.origin)
                    u.searchParams.set('room', room.code)
                    u.searchParams.set('host', '1')
                    u.hash = new URLSearchParams({ pass: hostToken }).toString()
                    try {
                      await navigator.clipboard.writeText(u.toString())
                      setCopiedKey('host-board')
                    } catch {
                      setManualLink(u.toString())
                    }
                  }}
                >
                  {copiedKey === 'host-board' ? <Check size={13} /> : <Copy size={13} />}{' '}
                  {copiedKey === 'host-board'
                    ? 'Private host link copied'
                    : 'Copy private host board link'}
                </button>
              )}
            </div>
          )}
        </div>

        <div className="post-layout draft-board-layout">
          <section className="letter-sheet draft-roster-sheet">
            <div className="roster-sheet-head">
              <div className="letter-title">
                <Mail />
                <h2>Private gift invitations</h2>
              </div>
              <span className="draft-progress-pill" aria-live="polite">
                {count} / {invites.length} unwrapped
              </span>
            </div>
            <div className="draft-progress-track" aria-hidden="true">
              <div
                className="draft-progress-fill"
                style={{ width: pct + '%' }}
              />
            </div>
            <div className="draft-pick-list">
              {invites.map((p, idx) => (
                <div
                  className={
                    'post-row draft-pick-row ' + (p.unlocked ? 'is-drafted' : '')
                  }
                  key={p.id}
                >
                  <div className="pick-identity">
                    <span className="pick-number">
                      #{String(idx + 1).padStart(2, '0')}
                    </span>
                    <div>
                      <strong>{p.name}</strong>
                      <small className={p.unlocked ? 'status-done' : ''}>
                        {p.unlocked
                          ? '🎁 Present unwrapped!'
                          : '🎀 Wrapped under the tree · waiting'}
                      </small>
                    </div>
                  </div>
                  <div className="pick-actions">
                    <button
                      className="secondary"
                      onClick={() => copy(p.id, p.name, p.pass, false)}
                      aria-label={'Copy invitation for ' + p.name}
                    >
                      {copiedKey === 'link:' + p.id ? (
                        <Check size={14} />
                      ) : (
                        <Copy size={14} />
                      )}{' '}
                      {copiedKey === 'link:' + p.id ? 'Copied' : 'Copy link'}
                    </button>
                    <button
                      className="secondary invite-msg-btn"
                      onClick={() => copy(p.id, p.name, p.pass, true)}
                      aria-label={'Copy invite message for ' + p.name}
                    >
                      {copiedKey === 'msg:' + p.id ? (
                        <Check size={14} />
                      ) : (
                        <MessageSquareText size={14} />
                      )}{' '}
                      {copiedKey === 'msg:' + p.id ? 'Copied' : 'Invite text'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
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

          <div className="host-tree-panel">
            <ChristmasTreeHero
              sound={sound}
              litRatio={litRatio}
              caption={
                count === invites.length && invites.length > 0
                  ? 'All gifts unwrapped! Tap to celebrate'
                  : `${count} of ${invites.length} ornaments glowing`
              }
            />
          </div>
        </div>
      </section>
    )
  }

  const step = room.recipient
    ? rituals.length
    : Math.max(
        0,
        rituals.findIndex((r) => r.stage === chapter),
      )
  const isUnwrapPhase = Boolean(room.recipient) || chapter === 'dial'
  const playerName = player?.name || 'Guest'

  async function enterExperience() {
    buzz([20, 35, 30])
    if (sound) {
      try {
        await activateAudio()
        magicSparkle()
      } catch {
        /* ignore audio autoplay blocks */
      }
    }
    setWelcomed(true)
  }

  return (
    <section
      ref={page}
      className={
        'remote-page player-journey christmas-journey ' +
        (room.recipient ? 'has-letter' : '')
      }
    >
      <div className="remote-snow-layer" aria-hidden="true">
        <HolidaySnow density={48} embers />
      </div>

      {!welcomed ? (
        <section className="ritual-card welcome-curtain-card">
          <span className="ritual-badge">
            <Sparkles size={13} /> Private Secret Santa Invitation · Room{' '}
            {room.code}
          </span>
          <div className="welcome-emblem" aria-hidden="true">
            🎄
          </div>
          <h2>
            Hey <em>{playerName}</em>, your Secret Santa draw is ready!
          </h2>
          <p className="welcome-copy">
            Three quick Christmas surprises stand between you and discovering
            who you’re gifting this year. Your match is 100% private and sealed
            just for you.
          </p>
          <div className="sound-tip-pill">
            <Volume2 size={16} /> Turn your volume UP for sleigh bells &amp;
            holiday chimes
          </div>
          <div className="ritual-actions">
            <button
              type="button"
              className="primary christmas-cta welcome-start-btn"
              onClick={() => void enterExperience()}
            >
              <Sparkles size={17} /> Step Under the Tree{' '}
              <ArrowRight size={17} />
            </button>
          </div>
        </section>
      ) : (
        <>
          <div className="santa-welcome-bar">
            <span className="welcome-greeting">
              <Sparkles size={14} />{' '}
              {practice
                ? 'Welcome to the Demo Secret Santa Draw!'
                : `Hey ${playerName}! Complete 3 quick holiday surprises to reveal who you’re gifting.`}
            </span>
            <strong>
              {room.recipient ? 'Match Revealed' : `Step ${step + 1} of 3`}
            </strong>
          </div>

          <OrnamentGarland step={step} />

          {!isUnwrapPhase && room.puzzle ? (
            chapter === 'rail' ? (
              <TreeLightPuzzle
                seed={room.puzzle.seed}
                sound={sound}
                onComplete={() => action({ type: 'route', turns: [0, 0, 0] })}
              />
            ) : (
              <SnowGlobeGame
                seed={room.puzzle.seed}
                sound={sound}
                onComplete={(notes) => action({ type: 'bells', notes })}
              />
            )
          ) : (
            <GiftUnwrapReveal
              playerName={playerName}
              recipient={room.recipient}
              draftPool={room.draftPool}
              budget={room.budget}
              date={room.date}
              code={room.code}
              sound={sound}
              alreadyUnlocked={mountedUnlocked.current}
              onUnlock={
                room.puzzle
                  ? () =>
                      action({
                        type: 'crack',
                        turns: solutionGears(room.puzzle!.seed),
                      })
                  : undefined
              }
            />
          )}
        </>
      )}

      {error && (
        <p role="alert" className="remote-error">
          {error}
        </p>
      )}

      {!practice && room.recipient && (
        <section className="ritual-card wishlist-card">
          <div className="wishlist-card-head">
            <Gift size={20} />
            <div>
              <h3>Leave a wish-list hint for your own Secret Santa</h3>
              <p>
                Whoever drew your name will see this note on their gift tag—tap
                a quick idea or write your own!
              </p>
            </div>
          </div>
          <div className="wishlist-chips" aria-label="Quick gift hint ideas">
            {quickWishChips.map((chip) => (
              <button
                key={chip}
                type="button"
                className="wish-chip"
                onClick={() => {
                  const next = hint.trim() ? `${hint.trim()}, ${chip}` : chip
                  setHint(next.slice(0, 160))
                  setSaved(false)
                  setError('')
                }}
              >
                {chip}
              </button>
            ))}
          </div>
          <form
            className="wishlist-form"
            onSubmit={async (e) => {
              e.preventDefault()
              setSaved(false)
              try {
                await action({ type: 'hint', hint })
                setSaved(true)
                buzz(20)
              } catch (e) {
                setError((e as Error).message)
              }
            }}
          >
            <input
              aria-label="Your gift wish-list hint"
              maxLength={160}
              value={hint}
              onChange={(e) => {
                setHint(e.target.value)
                setError('')
                setSaved(false)
              }}
              placeholder="e.g. Specialty coffee beans, cozy hoodie (size M), thriller books…"
            />
            <button className="primary christmas-cta">
              {saved ? 'Wish saved ✓' : 'Save hint'}
            </button>
          </form>
        </section>
      )}
    </section>
  )
}
