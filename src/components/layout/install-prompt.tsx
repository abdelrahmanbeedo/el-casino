import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Download, X } from 'lucide-react'

type InstallChoice = { outcome: 'accepted' | 'dismissed' }
type InstallEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<InstallChoice>
}

const STORAGE_KEY = 'el-casino:pwa-prompt-dismissed-at'
const DISMISS_WINDOW = 7 * 24 * 60 * 60 * 1000
const AUTH_ROUTES = ['/login', '/register', '/forgot-password', '/reset-password']

function isStandalone() {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true
  )
}

function isMobile() {
  return /Android|iPhone|iPad|iPod|Mobile/i.test(window.navigator.userAgent) || window.matchMedia('(pointer: coarse)').matches
}

function wasDismissedRecently() {
  const value = Number(window.localStorage.getItem(STORAGE_KEY) || 0)
  return Boolean(value) && Date.now() - value < DISMISS_WINDOW
}

export default function InstallPrompt() {
  const { pathname } = useLocation()
  const [deferred, setDeferred] = useState<InstallEvent | null>(null)
  const [visible, setVisible] = useState(false)
  const authPage = AUTH_ROUTES.includes(pathname)

  useEffect(() => {
    if (isStandalone() || wasDismissedRecently() || !isMobile()) return

    const onBeforeInstallPrompt = (event: Event) => {
      event.preventDefault()
      setDeferred(event as InstallEvent)
      setVisible(true)
    }
    const onInstalled = () => {
      window.localStorage.setItem(STORAGE_KEY, String(Date.now()))
      setVisible(false)
      setDeferred(null)
    }

    window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt)
    window.addEventListener('appinstalled', onInstalled)

    const timer = window.setTimeout(() => setVisible(true), 900)

    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  const dismiss = () => {
    window.localStorage.setItem(STORAGE_KEY, String(Date.now()))
    setVisible(false)
  }

  const install = async () => {
    if (!deferred) {
      dismiss()
      return
    }
    const event = deferred
    setDeferred(null)
    try {
      await event.prompt()
      const choice = await event.userChoice
      if (choice.outcome === 'accepted') dismiss()
      else setVisible(true)
    } catch {
      dismiss()
    }
  }

  if (!visible) return null

  const canInstall = Boolean(deferred)

  return (
    <aside
      className={`pwa-prompt${authPage ? ' pwa-prompt--auth' : ''}`}
      role="region"
      aria-label="Install EL-CASINO"
    >
      <button type="button" className="pwa-prompt__close" onClick={dismiss} aria-label="Dismiss install prompt">
        <X size={16} aria-hidden="true" />
      </button>

      <img className="pwa-prompt__logo" src="/favicon.png" alt="" aria-hidden="true" />

      <div className="pwa-prompt__body">
        <p className="pwa-prompt__eyebrow">Take the league with you</p>
        <h2 className="pwa-prompt__title">Install EL-CASINO</h2>
        <p className="pwa-prompt__copy">
          {canInstall
            ? 'One tap and it lands on your home screen. No app store needed.'
            : 'Add it from your browser menu so every bet is one tap away.'}
        </p>

        {!canInstall && (
          <ol className="pwa-prompt__steps">
            <li>Open your browser menu or Share sheet</li>
            <li>Choose Add to Home Screen</li>
            <li>Confirm and jump back into the league</li>
          </ol>
        )}

        <div className="pwa-prompt__actions">
          <button type="button" className="pwa-prompt__install" onClick={install}>
            {canInstall ? 'Install app' : 'Got it'}
            {canInstall && <Download size={16} aria-hidden="true" />}
          </button>
          <button type="button" className="pwa-prompt__later" onClick={dismiss}>
            Not now
          </button>
        </div>
      </div>
    </aside>
  )
}
