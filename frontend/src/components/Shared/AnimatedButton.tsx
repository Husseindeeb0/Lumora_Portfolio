import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

interface CommonProps {
  children: ReactNode
  /** Size, shape and colors of the button itself (e.g. "rounded-full bg-gold px-10 py-[15px] text-white"). */
  className?: string
  /** Color of the layer that fills the button on hover (default: the site's dark color). */
  fillClassName?: string
}

type AnimatedButtonProps = CommonProps &
  (
    | { to: string; href?: never; onClick?: never; type?: never; disabled?: never }
    | { href: string; to?: never; onClick?: never; type?: never; disabled?: never }
    | { type?: 'button' | 'submit'; onClick?: () => void; disabled?: boolean; to?: never; href?: never }
  )

/**
 * The live site's "thm-btn": on hover a layer of color grows from the bottom-left corner until it fills the
 * button (its width grows from 0 to 100% while it slides up). The layer's moving edge has the button's own
 * curve, so it meets the button's end as the same shape; the extra 4px hide the old color there. Plain CSS transitions through Tailwind; a
 * link to a page (to), a link to another site (href, opens in a new tab) or a button.
 */
export default function AnimatedButton({ children, className = '', fillClassName = 'bg-mellis-black', ...props }: AnimatedButtonProps) {
  const classes = `group/btn relative isolate inline-flex items-center justify-center overflow-hidden no-underline transition-all duration-300 hover:-translate-y-0.75 disabled:pointer-events-none disabled:opacity-65 ${className}`

  const content = (
    <>
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-y-0 left-0 -z-10 w-0 translate-y-full rounded-r-[inherit] transition-all duration-500 ease-in-out group-hover/btn:w-[calc(100%+4px)] group-hover/btn:translate-y-0 ${fillClassName}`}
      />
      {children}
    </>
  )

  if (props.to !== undefined) {
    return (
      <Link to={props.to} className={classes}>
        {content}
      </Link>
    )
  }

  if (props.href !== undefined) {
    return (
      <a href={props.href} target="_blank" rel="noopener noreferrer" className={classes}>
        {content}
      </a>
    )
  }

  return (
    <button type={props.type ?? 'button'} onClick={props.onClick} disabled={props.disabled} className={`cursor-pointer ${classes}`}>
      {content}
    </button>
  )
}
