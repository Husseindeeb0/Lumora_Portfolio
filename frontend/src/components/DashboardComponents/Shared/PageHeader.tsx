import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { LucideIcon } from 'lucide-react'

interface PageHeaderProps {
  title: string
  icon?: LucideIcon
  /** The last breadcrumb item (defaults to the title). */
  breadcrumb?: string
  /** Buttons shown on the right of the title. */
  actions?: ReactNode
}

/** The title + "Dashboard / Page" breadcrumb at the top of every dashboard page. */
export default function PageHeader({ title, icon: Icon, breadcrumb, actions }: PageHeaderProps) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="page-title">
          {Icon && <Icon className="size-[0.9em]" />}
          {title}
        </h1>
        <nav className="breadcrumb" aria-label="breadcrumb">
          <Link to="/dashboard">Dashboard</Link>
          <span className="active">{breadcrumb ?? title}</span>
        </nav>
      </div>
      {actions && <div className="mb-6 flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}
