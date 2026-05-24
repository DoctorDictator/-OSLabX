import type { InputHTMLAttributes } from 'react'
import { classNames } from '../../core/utils/classNames'
import { ErrorMessage } from './ErrorMessage'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}

export function Input({ className, label, error, id, ...props }: InputProps) {
  return (
    <label className="block">
      {label ? (
        <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-[#858a7d]">
          {label}
        </span>
      ) : null}
      <input
        className={classNames(
          'h-11 w-full rounded-[18px] border border-white/10 bg-[#090a09] px-4 text-sm font-medium text-[#f6f7ee] outline-none placeholder:text-[#62675e] focus:border-[#dfff5f]/70 focus:ring-2 focus:ring-[#dfff5f]/15',
          error && 'border-[#ff6b5f]/60 focus:border-[#ff6b5f]/70 focus:ring-[#ff6b5f]/15',
          className,
        )}
        id={id}
        {...props}
      />
      <ErrorMessage className="mt-2">{error}</ErrorMessage>
    </label>
  )
}
