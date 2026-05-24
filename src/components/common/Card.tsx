import type { HTMLAttributes } from 'react'
import { classNames } from '../../core/utils/classNames'

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={classNames(
        'rounded-[28px] border border-white/10 bg-[#171917] p-5 shadow-[0_18px_42px_rgba(0,0,0,0.28)]',
        className,
      )}
      {...props}
    />
  )
}
