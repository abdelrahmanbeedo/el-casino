import type { LucideIcon } from 'lucide-react'
import { Link } from 'react-router-dom'

type Props = {
  icon: LucideIcon
  title: string
  text: string
  action?: string
  actionLabel?: string
}

export function EmptyState({ icon: Icon, title, text, action, actionLabel }: Props) {
  return (
    <div className="empty">
      <span className="empty-icon">
        <Icon size={22} strokeWidth={1.7} aria-hidden="true" />
      </span>
      <h3 className="empty-title">{title}</h3>
      <p className="empty-text">{text}</p>
      {action && actionLabel && (
        <Link to={action} className="btn btn--primary">
          {actionLabel}
        </Link>
      )}
    </div>
  )
}
