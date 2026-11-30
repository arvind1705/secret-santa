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
  Gift,
  Lock,
  Monitor,
  ScanLine,
  Shuffle,
  Snowflake,
  Sparkles,
  Trees,
  Users,
  Volume2,
  VolumeX,
  Wand2,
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
import ChristmasTreeHero from './ChristmasTreeHero'
import Practice from './Practice'
import HolidaySnow from './HolidaySnow'
import StardustTrail from './StardustTrail'
import { Badge } from './Badge'
import { useSoundPreference } from './soundPreference'
import { themes, useChristmasTheme } from './theme'
import { api, save, stored, type Pass } from './session'
import './style.css'
import '@fontsource/instrument-serif/latin-400.css'
import '@fontsource/instrument-serif/latin-400-italic.css'
import './christmas.css'
import './night-post.css'
import './christmas-eve.css'

const phases: {
  icon: LucideIcon
  step: string
  title: string
  text: string
}[] = [
  {
    icon: Trees,
    step: '01',
    title: 'Light the Christmas Tree',
    text: 'Hang glowing ornaments along the pine branches until the golden North Star ignites with cascading celesta chimes.',
  },
  {
    icon: Snowflake,
    step: '02',
    title: 'Swirl the Magic Snow Globe',
    text: 'Shake your phone or swirl a crystal blizzard to wake the sleigh bells and echo a glowing three-note carol.',
  },
  {
    icon: Gift,
    step: '03',
    title: 'Untie, Rip & Unwrap',
    text: 'Pull the satin ribbon bow, tear open the holly wrapping paper, and watch your friends’ ornaments whirl into your match.',
  },
]

const sampleTen = [
  'Maya',
  'Noah',
  'Arjun',
  'Priya',
  'Liam',
  'Chloe',
  'Rohan',
  'Zoya',
  'Kabir',
  'Elena',
].join('\n')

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
        <Badge>CHRISTMAS EVE DRAFT</Badge>
        <h2>{title}</h2>
        {children}
      </div>
    </dialog>
  )
}

function Landing({
  show,
  sound,
}: {
  show: (m: Mode) => void
  sound: boolean
}) {
  return (
    <>
      <section className="hero christmas-hero">
        <div className="hero-atmosphere" aria-hidden="true">
          <div className="fairy-garland">
            {Array.from({ length: 18 }, (_, i) => (
              <span
                key={i}
                className={
                  'fairy-bulb ' +
                  (i % 3 === 1 ? 'crimson' : i % 3 === 2 ? 'emerald' : 'gold')
                }
                style={{ animationDelay: (i % 6) * 0.42 + 's' }}
              />
            ))}
          </div>
          <HolidaySnow density={64} embers />
        </div>

        <div className="pitch">
          <span className="post-eyebrow">
            <Sparkles size={14} /> Secret Santa Christmas Draft · 3 to 30 Friends
          </span>
          <h1>
            Unwrap Your
            <br />
            <em>Secret Santa.</em>
          </h1>
          <p>
            Turn your holiday gift draw into pure Christmas Eve magic. Send each
            friend a private invitation—they’ll light the tree, swirl a glowing
            snow globe, and physically rip open their present under the
            branches.
          </p>
          <div className="buttons">
            <button
              className="primary christmas-cta"
              onClick={() => show('host')}
            >
              <Gift size={18} /> Start a Christmas Draft{' '}
              <ArrowRight size={17} />
            </button>
            <a className="secondary" href="/?practice=1">
              Unwrap a Demo Gift <ArrowRight size={16} />
            </a>
          </div>

          <div className="facts">
            <span>
              <Users />
              3–30 friends
            </span>
            <span>
              <Clock3 />
              Play anytime
            </span>
            <span>
              <Lock />
              100% secret draw
            </span>
          </div>
        </div>

        <ChristmasTreeHero sound={sound} />
      </section>

      <section className="brief">
        <div className="section-title">
          <h2>Three Christmas Eve rituals before the big reveal</h2>
          <div className="rule" />
          <Snowflake className="section-flake" size={17} />
        </div>
        <div className="cards draft-steps-grid">
          {phases.map(({ icon: Icon, step, title, text }) => (
            <article className="brief-card draft-step-card" key={title}>
              <div className="card-top">
                <Icon size={24} strokeWidth={1.5} />
                <span className="step-num">RITUAL {step}</span>
              </div>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>

        <div className="draft-teaser christmas-teaser">
          <div className="teaser-copy">
            <span className="post-eyebrow">
              <Sparkles size={13} /> Tactile Magic + Holiday Audio
            </span>
            <h3>
              Pull the satin bow. Rip the paper. <em>Feel the WOW.</em>
            </h3>
            <p>
              Built with synthesized celesta chimes, real sleigh bells,
              wrapping-paper crinkle foley, and touch-to-tear physics—every
              friend gets an unforgettable Christmas Eve unwrap and a gold-foil
              gift tag they can save to their phone.
            </p>
            <div className="teaser-actions">
              <a className="primary christmas-cta" href="/?practice=1">
                Experience the Demo Unwrap <ArrowRight size={16} />
              </a>
              <button className="secondary" onClick={() => show('host')}>
                Create your group’s draft
              </button>
            </div>
          </div>
          <div className="teaser-ticket-wrap" aria-hidden="true">
            <div className="teaser-ticket">
              <div className="teaser-ticket-head">
                <span>✦ SECRET SANTA · DRAFT TICKET ✦</span>
                <span>PICK #04</span>
              </div>
              <p className="teaser-for">You are Secret Santa for</p>
              <strong className="teaser-mystery">
                <span>🎁 Unwrap to Reveal</span>
              </strong>
              <p className="teaser-hint">
                “Single-origin coffee beans &amp; a cozy scarf…”
              </p>
              <div className="teaser-stamps">
                <span>🎄 Tree Lit</span>
                <span>❄️ Globe Swirled</span>
                <span>🎀 Unwrapped</span>
              </div>
              <div className="teaser-wax">
                <Snowflake size={18} />
              </div>
            </div>
          </div>
        </div>

        <button className="join-live" onClick={() => show('join')}>
          <ScanLine size={16} /> Hosting a 10-player live party screen? Join a
          live crew <ArrowRight size={14} />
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
  const [namesText, setNamesText] = useState('')
  const [code, setCode] = useState(initial),
    [alias, setAlias] = useState(''),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false)
  const parsedNames = namesText
    .split(/\r?\n/)
    .map((n) => n.trim())
    .filter(Boolean)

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
                  names: parsedNames,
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
            <legend>Choose your exchange style</legend>
            <button
              type="button"
              aria-pressed={remote}
              onClick={() => setRemote(true)}
            >
              <Gift size={17} /> Under the Tree (Remote)
            </button>
            <button
              type="button"
              aria-pressed={!remote}
              onClick={() => setRemote(false)}
            >
              <Monitor size={17} /> Live Party (10)
            </button>
          </fieldset>
          {remote ? (
            <>
              <p>
                Everyone gets a private link to light the tree, swirl the snow
                globe, and unwrap their own Secret Santa present.
              </p>
              <label>
                <span className="roster-label-row">
                  <span>
                    Group roster <small>3–30, one per line</small>
                  </span>
                  <span
                    className={
                      'roster-count ' +
                      (parsedNames.length >= 3 && parsedNames.length <= 30
                        ? 'ready'
                        : '')
                    }
                  >
                    {parsedNames.length}{' '}
                    {parsedNames.length === 1 ? 'friend' : 'friends'}
                  </span>
                </span>
                <textarea
                  required
                  rows={5}
                  name="names"
                  value={namesText}
                  onChange={(e) => setNamesText(e.target.value)}
                  placeholder={'Maya\nNoah\nArjun\nPriya'}
                />
              </label>
              <button
                type="button"
                className="sample-fill-btn"
                onClick={() => setNamesText(sampleTen)}
              >
                <Wand2 size={14} /> Fill 10 sample names
              </button>
            </>
          ) : (
            <p>
              Open this room on a shared screen. Ten friends join on their
              phones and play together live.
            </p>
          )}
          <label>
            Gift budget <small>optional</small>
            <input
              name="budget"
              placeholder="e.g. ₹1,500 or $30"
              maxLength={40}
            />
          </label>
          <label>
            Exchange date / note <small>optional</small>
            <input
              name="date"
              placeholder="e.g. Dec 25 (gifts before Christmas Eve)"
              maxLength={64}
            />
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
      <button className="primary christmas-cta full" disabled={busy}>
        {busy
          ? 'Wrapping presents…'
          : starting === 'host'
            ? remote
              ? 'Create Christmas Draft Board'
              : 'Create live party room'
            : 'Join the crew'}{' '}
        <ArrowRight size={16} />
      </button>
    </form>
  )
}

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
        Create an Under the Tree exchange for 3–30 friends. Every person gets a
        personal link to unwrap their own Secret Santa match on their schedule.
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
        For an in-person party, pick Live Party (10) to run a shared-screen
        heist game with phones.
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
  const { theme, setTheme } = useChristmasTheme()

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
      <StardustTrail />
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
            <span>Under the Tree</span>
          </a>
          <div className="nav-right">
            <div className="theme-switcher" role="group" aria-label="Christmas theme">
              {themes.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className={'theme-pill ' + (theme === t.id ? 'active' : '')}
                  aria-pressed={theme === t.id}
                  aria-label={`Switch theme to ${t.label}`}
                  title={t.label}
                  onClick={() => setTheme(t.id)}
                >
                  <i style={{ background: t.swatch }} aria-hidden="true" />
                  <span>{t.label}</span>
                </button>
              ))}
            </div>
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
              <BookOpen size={16} /> How it works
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
          <Landing show={setMode} sound={sound} />
        )}
      </main>
      <footer>
        <div className="shell">
          <span>
            <Snowflake size={14} /> UNDER THE TREE · SECRET SANTA DRAFT
          </span>
          <span>Holiday Gift Exchange</span>
        </div>
      </footer>
      {mode && (
        <Modal
          title={
            mode === 'host'
              ? 'Start a Christmas Draft'
              : mode === 'join'
                ? 'Join a live crew'
                : 'How the Christmas draft works'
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
