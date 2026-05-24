import type { HTMLAttributes } from 'react'
import { classNames } from '../../core/utils/classNames'

type BadgeVariant = 'available' | 'warning' | 'neutral'

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant
}

const variantClasses: Record<BadgeVariant, string> = {
  available: 'border-[#dfff5f]/50 bg-[#dfff5f]/15 text-[#dfff5f]',
  warning: 'border-[#ff9d22]/50 bg-[#ff9d22]/15 text-[#ffbc57]',
  neutral: 'border-white/10 bg-white/[0.07] text-[#d8dccf]',
}

export function Badge({
  className,
  variant = 'neutral',
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={classNames(
        'inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold',
        variantClasses[variant],
        className,
      )}
      {...props}
    >
      {children}
    </span>
  )
}
