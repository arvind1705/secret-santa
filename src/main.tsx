import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowRight,
  BookOpen,
  Clock3,
  Mail,
  Gift,
  KeyRound,
  Monitor,
  ScanLine,
  Shuffle,
  Snowflake,
  Users,
  Volume2,
  VolumeX,
  X,
  type LucideIcon,
} from 'lucide-react'
import gsap from 'gsap'
import '@fontsource/barlow-condensed/600.css'
import '@fontsource/barlow-condensed/700.css'
import '@fontsource/barlow-condensed/800.css'
import '@fontsource/barlow-condensed/800-italic.css'
import '@fontsource/dm-sans/400.css'
import '@fontsource/dm-sans/600.css'
import '@fontsource/ibm-plex-mono/500.css'
import Play from './Play'
import WinterVault from './WinterVault'
import Practice from './Practice'
import { Badge } from './Badge'
import { useSoundPreference } from './soundPreference'
import { api, save, stored, type Pass } from './session'
import './style.css'
import '@fontsource/instrument-serif/latin-400.css'
import '@fontsource/instrument-serif/latin-400-italic.css'
import './christmas.css'
import './night-post.css'

const phases: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: Mail,
    title: 'Write the invitations',
    text: 'Put the names in your Christmas postbag. Send each friend their own private link.',
  },
  {
    icon: KeyRound,
    title: 'Turn the brass key',
    text: 'Connect the train tracks, echo the bells, and turn the vault wheels.',
  },
  {
    icon: Gift,
    title: 'Break the wax seal',
    text: 'Inside the letter is the name of the person you’ll surprise this Christmas.',
  },
]
const aliases = [
  'Tinsel Fox',
  'Silent Sleigh',
  'Agent Eggnog',
  'Frostbyte',
  'Peppermint Jack',
  'Holly Ghost',
  'Velvet Boots',
  'Snowblind',
  'Ginger Snap',
  'Silver Bell',
]
type Mode = 'host' | 'join' | 'manual' | null
const getRoute = () => ({
  code: new URLSearchParams(location.search).get('room')?.toUpperCase() || '',
  host: new URLSearchParams(location.search).has('host'),
})
function Modal({
  title,
  children,
  close,
}: {
  title: string
  children: ReactNode
  close: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current!
    d.showModal()
    return () => d.close()
  }, [])
  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="modal-in">
        <button
          className="close icon-btn"
          aria-label="Close dialog"
          onClick={close}
        >
          <X size={19} />
        </button>
        <Badge>NORTH POLE POST</Badge>
        <h2>{title}</h2>
        {children}
      </div>
    </dialog>
  )
}
function Landing({ show }: { show: (m: Mode) => void }) {
  return (
    <>
      <section className="hero">
        <div className="pitch">
          <span className="post-eyebrow">
            <Mail size={15} /> The midnight Christmas post
          </span>
          <h1>
            The North Pole
            <br />
            <em>Heist.</em>
          </h1>
          <p>
            Send your friends aboard the night train. Three puzzles and a
            wax-sealed letter stand between each player and their Secret Santa
            draw.
          </p>
          <div className="buttons">
            <button className="primary" onClick={() => show('host')}>
              <KeyRound size={18} /> Host a heist <ArrowRight size={17} />
            </button>
            <a className="secondary" href="/?practice=1">
              Play a practice run <ArrowRight size={16} />
            </a>
          </div>

          <div className="facts">
            <span>
              <Users />
              3–30 by post
            </span>
            <span>
              <Clock3 />
              Play anytime
            </span>
          </div>
        </div>
        <WinterVault preview globe />
      </section>
      <section className="brief">
        <div className="section-title">
          <h2>How the Christmas post works</h2>
          <div className="rule" />
          <Snowflake className="section-flake" size={17} />
        </div>
        <div className="cards">
          {phases.map(({ icon: Icon, title, text }) => (
            <article className="brief-card" key={title}>
              <div className="card-top">
                <Icon size={24} strokeWidth={1.5} />
              </div>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
        <button className="join-live" onClick={() => show('join')}>
          <ScanLine size={16} /> Join a live crew <ArrowRight size={14} />
        </button>
      </section>
    </>
  )
}
function StartForm({
  initial,
  starting,
  enter,
}: {
  initial: string
  starting: 'join' | 'host'
  enter: (pass: Pass, host: boolean) => void
}) {
  const [remote, setRemote] = useState(true)
  const [code, setCode] = useState(initial),
    [alias, setAlias] = useState(''),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false)
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setBusy(true)
    setError('')
    const fields = Object.fromEntries(new FormData(e.currentTarget))
    try {
      if (starting === 'host') {
        enter(
          await api<Pass>(
            '/api/rooms',
            remote
              ? {
                  ...fields,
                  mode: 'remote',
                  names: String(fields.names || '')
                    .split(/\r?\n/)
                    .map((n) => n.trim())
                    .filter(Boolean),
                }
              : fields,
          ),
          true,
        )
      } else {
        const normalized = code.trim().toUpperCase()
        const pass = stored(normalized, false) || {
          code: normalized,
          token:
            sessionStorage.getItem('heist.pending.' + normalized) ||
            crypto.randomUUID?.() ||
            newPlayerKey(),
        }
        sessionStorage.setItem('heist.pending.' + normalized, pass.token)
        await api(
          '/api/rooms/' + normalized + '/join',
          { ...fields, alias },
          pass.token,
        )
        enter(pass, false)
        sessionStorage.removeItem('heist.pending.' + normalized)
      }
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <form onSubmit={submit}>
      {starting === 'host' ? (
        <>
          <fieldset className="choose-mode">
            <legend>How will everyone play?</legend>
            <button
              type="button"
              aria-pressed={remote}
              onClick={() => setRemote(true)}
            >
              <Gift size={17} /> Christmas post
            </button>
            <button
              type="button"
              aria-pressed={!remote}
              onClick={() => setRemote(false)}
            >
              <Monitor size={17} /> Live heist
            </button>
          </fieldset>
          {remote ? (
            <>
              <p>
                One personal invitation per player. Everyone can crack the vault
                at a different time.
              </p>
              <label>
                Crew names <small>3–30, one per line</small>
                <textarea
                  required
                  rows={5}
                  name="names"
                  placeholder={'Maya\nNoah\nArjun'}
                />
              </label>
            </>
          ) : (
            <p>
              Open this room on a shared screen. Ten agents join on their phones
              and play together.
            </p>
          )}
          <label>
            Gift budget <small>optional</small>
            <input name="budget" placeholder="e.g. ₹1,000" maxLength={40} />
          </label>
          <label>
            Exchange date <small>optional</small>
            <input name="date" type="date" />
          </label>
        </>
      ) : (
        <>
          <p>
            Enter the six-character code from the shared screen to collect your
            crew pass.
          </p>
          <label>
            Room code
            <input
              required
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="ABC234"
              maxLength={6}
              minLength={6}
              pattern="[A-Z2-9]{6}"
              autoCapitalize="characters"
            />
          </label>
          <label>
            Your name
            <input
              name="name"
              required
              maxLength={32}
              placeholder="What your crew calls you"
            />
          </label>
          <label>
            Agent alias
            <div className="input-action">
              <input
                required
                value={alias}
                onChange={(e) => setAlias(e.target.value)}
                maxLength={32}
                placeholder="e.g. Tinsel Fox"
              />
              <button
                type="button"
                className="icon-btn"
                aria-label="Generate agent alias"
                onClick={() =>
                  setAlias(
                    aliases.filter((a) => a !== alias)[
                      Math.floor(
                        Math.random() * (aliases.includes(alias) ? 9 : 10),
                      )
                    ],
                  )
                }
              >
                <Shuffle size={17} />
              </button>
            </div>
          </label>
          <label>
            Gift hint <small>optional</small>
            <input
              name="hint"
              placeholder="One thing your Santa should know"
              maxLength={160}
            />
          </label>
        </>
      )}
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      <button className="primary full" disabled={busy}>
        {busy
          ? 'Connecting…'
          : starting === 'host'
            ? remote
              ? 'Prepare invitations'
              : 'Create heist room'
            : 'Join the crew'}{' '}
        <ArrowRight size={16} />
      </button>
    </form>
  )
}
// randomUUID requires HTTPS. LAN rooms still have access to getRandomValues.
function newPlayerKey() {
  const b = crypto.getRandomValues(new Uint8Array(16))
  b[6] = (b[6] & 15) | 64
  b[8] = (b[8] & 63) | 128
  const h = Array.from(b, (n) => n.toString(16).padStart(2, '0')).join('')
  return [
    h.slice(0, 8),
    h.slice(8, 12),
    h.slice(12, 16),
    h.slice(16, 20),
    h.slice(20),
  ].join('-')
}
function Manual() {
  return (
    <div className="manual">
      <p>
        Choose Christmas post for a remote exchange. Each friend gets a personal
        invitation and can take a turn on their own schedule.
      </p>
      {phases.map(({ title, text }, i) => (
        <div key={title}>
          <b>0{i + 1}</b>
          <section>
            <h3>{title}</h3>
            <p>{text}</p>
          </section>
        </div>
      ))}
      <p>
        For a party together, choose Live heist when you create a room. Ten
        players scan the shared screen and solve five paired missions.
      </p>
    </div>
  )
}
function App() {
  const [route, setRoute] = useState(getRoute),
    [pass, setPass] = useState<Pass | null>(() => {
      const r = getRoute()
      return r.code ? stored(r.code, r.host) : null
    })
  const [mode, setMode] = useState<Mode>(() =>
    getRoute().code && !pass ? 'join' : null,
  )
  const { sound, toggleSound } = useSoundPreference()
  function leave() {
    history.pushState({}, '', '/')
    setRoute(getRoute())
    setMode(null)
    setPass(null)
  }
  useEffect(() => {
    const cb = () => {
      const r = getRoute(),
        p = stored(r.code, r.host)
      setRoute(r)
      setPass(p)
      setMode(r.code && !p ? 'join' : null)
    }
    window.addEventListener('popstate', cb)
    return () => window.removeEventListener('popstate', cb)
  }, [])
  useEffect(() => {
    if (!pass && !matchMedia('(prefers-reduced-motion: reduce)').matches)
      gsap.fromTo(
        '.hero,.brief',
        { opacity: 0, y: 9 },
        { opacity: 1, y: 0, duration: 0.42, stagger: 0.09, clearProps: 'all' },
      )
  }, [pass])
  function enter(p: Pass, host: boolean) {
    save(p, host)
    history.pushState({}, '', '/?room=' + p.code + (host ? '&host=1' : ''))
    setRoute(getRoute())
    setPass(p)
    setMode(null)
  }
  return (
    <>
      <header>
        <div className="nav shell">
          <a
            className="brand"
            href="/"
            onClick={(e) => {
              e.preventDefault()
              leave()
            }}
          >
            <img src="/mark.svg" alt="" />
            <span>North Pole Post</span>
          </a>
          <div className="nav-right">
            <button
              className="sound"
              onClick={toggleSound}
              aria-pressed={sound}
              aria-label={sound ? 'Turn sound off' : 'Turn sound on'}
            >
              {sound ? <Volume2 size={16} /> : <VolumeX size={16} />}
              <span>SOUND {sound ? 'ON' : 'OFF'}</span>
            </button>
            <button className="guide" onClick={() => setMode('manual')}>
              <BookOpen size={16} /> How to play
            </button>
          </div>
        </div>
      </header>
      <main className="shell">
        {pass ? (
          <Play
            key={pass.code + pass.token}
            pass={pass}
            sound={sound}
            leave={leave}
          />
        ) : new URLSearchParams(location.search).has('practice') ? (
          <Practice sound={sound} />
        ) : (
          <Landing show={setMode} />
        )}
      </main>
      <footer>
        <div className="shell">
          <span>
            <Snowflake size={14} /> NORTH POLE POST OFFICE
          </span>
          <span>Christmas correspondence</span>
        </div>
      </footer>
      {mode && (
        <Modal
          title={
            mode === 'host'
              ? 'Host a heist'
              : mode === 'join'
                ? 'Join a crew'
                : 'How to play'
          }
          close={() => setMode(null)}
        >
          {mode === 'manual' ? (
            <Manual />
          ) : (
            <StartForm initial={route.code} starting={mode} enter={enter} />
          )}
        </Modal>
      )}
    </>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
