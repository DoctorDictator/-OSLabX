import type { ReactNode } from 'react'
import { classNames } from '../../core/utils/classNames'

interface EmptyStateProps {
  title: string
  description?: string
  action?: ReactNode
  className?: string | undefined
}

export function EmptyState({
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={classNames(
        'flex min-h-[320px] flex-col items-center justify-center rounded-[28px] border border-dashed border-white/12 bg-[#101210] px-6 py-12 text-center',
        className,
      )}
    >
      <div className="mb-4 h-12 w-12 rounded-full border border-[#dfff5f]/40 bg-[#dfff5f]/15" />
      <h2 className="text-lg font-semibold text-[#f6f7ee]">{title}</h2>
      {description ? (
        <p className="mt-2 max-w-xl text-sm leading-6 text-[#aeb4a8]">
          {description}
        </p>
      ) : null}
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  )
}
