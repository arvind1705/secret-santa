import { inviteUrl } from './invite'
import { useState, useRef, useEffect } from 'react'
import {
  ArrowRight,
  Check,
  Copy,
  Radio,
  Users,
  ShieldCheck,
  Fingerprint,
  LockKeyhole,
  ChevronRight,
} from 'lucide-react'
import QRCode from 'qrcode'
import { jobs, roleName, type RoomView } from './game'
import { useRoom, type Pass } from './session'
import { tone } from './audio'
import { Badge } from './Badge'
import MissionControl from './MissionControl'
import Schematic from './Schematic'
import RemoteRoom from './RemoteRoom'
import { downloadPoster } from './crewPoster'
const jingles = [
  [392, 440, 392, 330],
  [330, 330, 330, 330, 330, 330, 330, 392, 262, 294, 330],
  [392, 349, 330, 294, 262, 294, 330, 262],
  [262, 349, 349, 349, 392, 440, 440, 440],
]
function JoinCode({ code }: { code: string }) {
  const [qr, setQR] = useState(''),
    [copied, setCopied] = useState(false)
  const url = inviteUrl(code)
  useEffect(() => {
    QRCode.toDataURL(url, {
      width: 188,
      margin: 2,
      color: { dark: '#161914', light: '#edf0df' },
    }).then(setQR)
  }, [url])
  return (
    <div className="join-box">
      {qr && (
        <img src={qr} width="104" height="104" alt="Scan to join this room" />
      )}
      <div>
        <span className="micro">CREW ACCESS CODE</span>
        <strong>{code}</strong>
        <button
          className="link-btn"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(url)
              setCopied(true)
            } catch {
              window.prompt('Copy the crew invite', url)
            }
          }}
        >
          {copied ? <Check size={13} /> : <Copy size={13} />}{' '}
          {copied ? 'Invite copied' : 'Copy invite link'}
        </button>
      </div>
    </div>
  )
}
export default function Play({
  pass,
  sound,
  leave,
}: {
  pass: Pass
  sound: boolean
  leave: () => void
}) {
  const { room, connection, action } = useRoom(pass)
  const [error, setError] = useState(''),
    [busy, setBusy] = useState(false),
    [opened, setOpened] = useState(false),
    [feed, setFeed] = useState<number[]>([])
  const previous = useRef<RoomView | null>(null),
    holdQueue = useRef(Promise.resolve()),
    holding = useRef(false)
  useEffect(() => {
    if (!room) return
    const old = previous.current
    if (old && room.host) {
      const cleared = room.done.flatMap((done, i) =>
        done && !old.done[i] ? [i] : [],
      )
      if (cleared.includes(4)) setFeed([4])
      else if (cleared.length) setFeed((queue) => [...queue, ...cleared])
      if (sound && cleared.includes(2)) {
        const tune = jingles[room.record ?? 0]
        tune.forEach((note, i) => tone(note, 0.27, i * 0.2, 'triangle'))
      }
      if (sound && room.phase === 'reveal' && old.phase !== 'reveal') {
        tone(66, 1, 0.4, 'triangle')
        tone(330, 0.65, 1.1)
        tone(495, 0.75, 1.35)
      } else if (
        sound &&
        (old.done.join() !== room.done.join() ||
          old.held.length < room.held.length)
      )
        tone(260 + room.held.length * 25, 0.17)
    }
    previous.current = room
  }, [room, sound])
  useEffect(() => {
    if (!feed.length) return
    const id = window.setTimeout(() => setFeed((q) => q.slice(1)), 2300)
    return () => clearTimeout(id)
  }, [feed[0]])
  useEffect(() => setError(''), [room?.step, room?.phase])
  async function act(body: unknown) {
    setError('')
    setBusy(true)
    try {
      await action(body)
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }
  function hold(down: boolean) {
    if (holding.current === down) return
    holding.current = down
    holdQueue.current = holdQueue.current
      .then(() => action({ type: 'hold', down }))
      .catch((e) => {
        setError((e as Error).message)
      })
  }
  useEffect(() => {
    if (room?.phase !== 'crack') return
    const release = () => hold(false)
    window.addEventListener('blur', release)
    return () => window.removeEventListener('blur', release)
  }, [room?.phase, action])
  if (!room)
    return (
      <section className="room-panel">
        <Badge>ROOM {pass.code}</Badge>
        <h2>{connection}</h2>
        <button className="secondary" onClick={leave}>
          Back to base
        </button>
      </section>
    )
  if (room.remote)
    return (
      <RemoteRoom
        room={room}
        action={action}
        sound={sound}
        hostToken={room.host ? pass.token : undefined}
      />
    )
  const me = room.crew.find((p) => p.id === room.me),
    job = me && me.role >= 0 ? Math.floor(me.role / 2) : 0,
    partner = me && room.crew.find((p) => p.role === (me.role ^ 1)),
    mission = jobs[job]
  const solve = (n: number) =>
    act({ type: 'solve', choice: n, step: room.step })
  return (
    <section className="ops">
      <div className="room-meta">
        <Badge>OPERATION {room.code}</Badge>
        <span className="micro">
          <Radio size={13} /> {connection}
        </span>
      </div>
      {room.host ? (
        <>
          <h1>
            {
              {
                lobby: 'ASSEMBLE THE CREW',
                heist: 'HEIST IN PROGRESS',
                crack: 'CRACK THE VAULT',
                reveal: 'THE LIST IS YOURS',
              }[room.phase]
            }
            <em>.</em>
          </h1>
          <div className="host-layout">
            <div className="room-panel">
              {room.phase === 'lobby' ? (
                <>
                  <JoinCode code={room.code} />
                  <p>
                    Scan on each agent’s phone. Start when all ten are here.
                  </p>
                  <h3>
                    Crew manifest <span>{room.crew.length} / 10</span>
                  </h3>
                  <div className="manifest">
                    {Array.from({ length: 10 }, (_, i) => (
                      <span key={i} className={room.crew[i] ? 'arrived' : ''}>
                        {String(i + 1).padStart(2, '0')}　
                        {room.crew[i]?.alias || 'Awaiting agent'}
                      </span>
                    ))}
                  </div>
                  <button
                    className="primary full"
                    disabled={room.crew.length !== 10 || busy}
                    onClick={() => act({ type: 'start' })}
                  >
                    Launch the heist <ArrowRight size={16} />
                  </button>
                </>
              ) : room.phase === 'heist' ? (
                <>
                  <h3>Mission status</h3>
                  {jobs.map((j, i) => (
                    <div className="mission-row" key={j.title}>
                      <span>{j.title}</span>
                      <b>{room.done[i] ? 'CLEARED' : 'IN PROGRESS'}</b>
                    </div>
                  ))}
                </>
              ) : room.phase === 'crack' ? (
                <>
                  <h3>Ten agents. Ten locks.</h3>
                  <p>Everyone, hold the button on your phone together.</p>
                  <div className="bulbs">
                    {room.crew.map((p) => (
                      <span
                        title={p.alias}
                        className={room.held.includes(p.id) ? 'lit' : ''}
                        key={p.id}
                      />
                    ))}
                  </div>
                  <strong>{room.held.length} / 10 locks engaged</strong>
                </>
              ) : (
                <>
                  <Badge>NORTH POLE NEWS</Badge>
                  <h3 className="headline">
                    Ten suspects steal Christmas list. Leave all valuables
                    behind.
                  </h3>
                  <p>Private dossiers have arrived on all ten phones.</p>
                  <div className="manifest">
                    {room.crew.map((p) => (
                      <span className="arrived" key={p.id}>
                        {p.alias}
                      </span>
                    ))}
                  </div>
                  <button
                    className="secondary"
                    onClick={() => downloadPoster(room)}
                  >
                    Save crew newspaper ↓
                  </button>
                </>
              )}
            </div>
            <Schematic
              open={room.phase === 'reveal'}
              event={room.phase === 'reveal' ? null : (feed[0] ?? null)}
            />
          </div>
        </>
      ) : (
        me && (
          <div className="phone room-panel">
            <span className="micro">AGENT / {me.alias}</span>
            {room.phase === 'lobby' ? (
              <>
                <h2>You’re on the crew.</h2>
                <p>
                  Keep this page open. Your assignment arrives when the host
                  launches the heist.
                </p>
                <div className="readout">
                  <Users />
                  {room.crew.length} / 10 agents ready
                </div>
              </>
            ) : room.phase === 'heist' ? (
              <>
                <h2>{roleName(me.role)}</h2>
                <p className="partner">
                  Your partner{' '}
                  <strong>
                    {partner?.alias} ({partner?.name})
                  </strong>
                </p>
                {room.done[job] ? (
                  <div className="readout">
                    <ShieldCheck />
                    Mission cleared. Stand by for the vault.
                  </div>
                ) : me.role % 2 === 0 ? (
                  <>
                    <p>{mission.clue}</p>
                    <div className="clue">
                      <span className="micro">
                        PRIVATE INTEL{' '}
                        {job === 3 ? ' / STOP ' + ((room.step || 0) + 1) : ''}
                      </span>
                      <strong>{room.clue}</strong>
                    </div>
                  </>
                ) : (
                  <>
                    <p>{mission.prompt}</p>
                    <MissionControl
                      key={job}
                      job={job}
                      step={room.step ?? 0}
                      busy={busy}
                      solve={solve}
                    />
                  </>
                )}
              </>
            ) : room.phase === 'crack' ? (
              <>
                <h2>Ready to crack?</h2>
                <p>
                  Hold together with the rest of the crew until all ten locks
                  click.
                </p>
                <button
                  className="hold"
                  onContextMenu={(e) => e.preventDefault()}
                  onPointerDown={(e) => {
                    e.currentTarget.setPointerCapture(e.pointerId)
                    hold(true)
                  }}
                  onPointerUp={() => hold(false)}
                  onPointerCancel={() => hold(false)}
                  onKeyDown={(e) => {
                    if ([' ', 'Enter'].includes(e.key)) {
                      e.preventDefault()
                      hold(true)
                    }
                  }}
                  onKeyUp={(e) => {
                    if ([' ', 'Enter'].includes(e.key)) {
                      e.preventDefault()
                      hold(false)
                    }
                  }}
                >
                  <Fingerprint size={45} />
                  Hold to crack
                </button>
                <p>{room.held.length} / 10 locks engaged</p>
              </>
            ) : (
              <>
                <h2>{opened ? 'Your gift target' : 'Special delivery'}</h2>
                {opened ? (
                  <div className="clue">
                    <span className="micro">CLASSIFIED DOSSIER</span>
                    <strong>{room.recipient?.name}</strong>
                    <p>
                      {room.recipient?.hint ||
                        'Your recipient is leaving the gift up to you.'}
                    </p>
                    {room.budget && <p>Gift budget · {room.budget}</p>}
                    {room.date && <p>Exchange date · {room.date}</p>}
                  </div>
                ) : (
                  <button className="envelope" onClick={() => setOpened(true)}>
                    <LockKeyhole />
                    Open private envelope
                    <ChevronRight />
                  </button>
                )}
                <p>Return in this browser to open your dossier again.</p>
              </>
            )}
          </div>
        )
      )}
      {error && room.phase !== 'reveal' && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
    </section>
  )
}
