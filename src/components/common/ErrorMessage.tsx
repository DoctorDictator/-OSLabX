import type { HTMLAttributes } from 'react'
import { classNames } from '../../core/utils/classNames'

export function ErrorMessage({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLParagraphElement>) {
  if (!children) {
    return null
  }

  return (
    <p
      className={classNames(
        'rounded-[18px] border border-[#ff6b5f]/30 bg-[#ff6b5f]/10 px-3 py-2 text-sm font-medium text-[#ffb3ad]',
        className,
      )}
      role="alert"
      {...props}
    >
      {children}
    </p>
  )
}
