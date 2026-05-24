import type { ButtonHTMLAttributes } from 'react'
import { classNames } from '../../core/utils/classNames'

type ButtonVariant = 'primary' | 'secondary' | 'ghost'
type ButtonSize = 'sm' | 'md'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  fullWidth?: boolean
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'border-[#dfff5f] bg-[#dfff5f] text-[#050605] shadow-[0_10px_24px_rgba(223,255,95,0.18)] hover:bg-[#ecff86] focus-visible:outline-[#dfff5f]',
  secondary:
    'border-white/10 bg-[#20231f] text-[#f6f7ee] hover:border-[#dfff5f]/35 hover:bg-[#292d28] focus-visible:outline-[#f6f7ee]',
  ghost:
    'border-transparent bg-transparent text-[#c5c9be] hover:bg-white/[0.07] hover:text-[#f6f7ee] focus-visible:outline-[#f6f7ee]',
}

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-9 px-3.5 text-sm',
  md: 'h-11 px-5 text-sm',
}

export function Button({
  className,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      className={classNames(
        'inline-flex items-center justify-center rounded-full border font-medium outline-none transition focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50',
        variantClasses[variant],
        sizeClasses[size],
        fullWidth && 'w-full',
        className,
      )}
      type={type}
      {...props}
    />
  )
}
