import { useEffect, useState } from 'react'

function remaining(target: number) {
  const diff = Math.max(0, target - Date.now())
  const totalSeconds = Math.floor(diff / 1000)
  const days = Math.floor(totalSeconds / 86400)
  const hours = Math.floor((totalSeconds % 86400) / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  const pad = (value: number) => String(value).padStart(2, '0')
  return days > 0 ? `${days}d ${pad(hours)}:${pad(minutes)}` : `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`
}

export function Countdown({ iso, className = '' }: { iso: string; className?: string }) {
  const target = new Date(iso).getTime()
  const [label, setLabel] = useState(() => (Number.isFinite(target) ? remaining(target) : '--:--:--'))

  useEffect(() => {
    if (!Number.isFinite(target)) return
    const update = () => setLabel(remaining(target))
    update()
    const timer = window.setInterval(update, 1000)
    return () => window.clearInterval(timer)
  }, [target])

  const closed = Number.isFinite(target) && target <= Date.now()
  return <span className={`timer mono ${className}`}>{closed ? 'Closed' : label}</span>
}
