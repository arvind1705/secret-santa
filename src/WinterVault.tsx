import { useEffect, useRef, useState } from 'react'
import { KeyRound, RotateCcw } from 'lucide-react'

export default function WinterVault({
  open = false,
  progress = 0,
  preview = false,
  globe = false,
}: {
  open?: boolean
  progress?: number
  preview?: boolean
  globe?: boolean
}) {
  const mount = useRef<HTMLDivElement>(null)
  const [demo, setDemo] = useState(false),
    [ready, setReady] = useState(false)
  const current = useRef({ open, progress })
  current.current = { open: preview ? demo : open, progress }
  useEffect(() => {
    let disposed = false,
      cleanup: (() => void) | undefined
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    async function loadScene() {
      if (motion.matches) {
        cleanup?.()
        cleanup = undefined
        setReady(false)
        return
      }
      try {
        const { mountVaultScene } = await import('./vaultScene')
        if (disposed || motion.matches || cleanup || !mount.current) return
        cleanup = mountVaultScene(
          mount.current,
          () => current.current,
          (ready) => {
            if (!disposed) setReady(ready)
          },
        )
      } catch {
        if (!disposed) setReady(false)
      }
    }
    void loadScene()
    motion.addEventListener('change', loadScene)
    return () => {
      disposed = true
      motion.removeEventListener('change', loadScene)
      cleanup?.()
    }
  }, [])
  return (
    <figure
      className={
        (globe ? 'snow-globe' : 'postcard') +
        ((preview ? demo : open) ? ' vault-opened' : '')
      }
    >
      <div
        className={
          'winter-window ' + ((preview ? demo : open) ? 'is-open' : '')
        }
      >
        <div aria-hidden="true" className="winter-aurora" />
        <div className="scene-backdrop" aria-hidden="true" />
        {!ready && <div className="vault-fallback" aria-hidden="true" />}
        <div
          className="winter-canvas"
          ref={mount}
          role="img"
          aria-label={
            (preview ? demo : open)
              ? 'The snowy Christmas vault opens to a wax-sealed letter'
              : 'A brass-wheeled red Christmas vault among snowy fir trees and wrapped gifts'
          }
        />
        {!globe && (
          <div className="postmark" aria-hidden="true">
            <span>NORTH POLE</span>
            <b>✶</b>
            <small>DRAFT VAULT</small>
          </div>
        )}
      </div>
      <figcaption>
        {!globe && <span>Secret Santa Draft Vault</span>}
        {preview ? (
          <button onClick={() => setDemo(!demo)} aria-pressed={demo}>
            {demo ? <RotateCcw size={14} /> : <KeyRound size={14} />}{' '}
            {demo ? 'Close vault' : 'Peek inside the vault'}
          </button>
        ) : (
          <span className="post-star">✶</span>
        )}
      </figcaption>
    </figure>
  )
}
