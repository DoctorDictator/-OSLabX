import type { SelectHTMLAttributes } from 'react'
import { classNames } from '../../core/utils/classNames'
import { ErrorMessage } from './ErrorMessage'

export interface SelectOption {
  label: string
  value: string
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  error?: string
  options: SelectOption[]
}

export function Select({
  className,
  label,
  error,
  options,
  id,
  ...props
}: SelectProps) {
  return (
    <label className="block">
      {label ? (
        <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-[#858a7d]">
          {label}
        </span>
      ) : null}
      <select
        className={classNames(
          'h-11 w-full rounded-[18px] border border-white/10 bg-[#090a09] px-4 text-sm font-medium text-[#f6f7ee] outline-none focus:border-[#dfff5f]/70 focus:ring-2 focus:ring-[#dfff5f]/15',
          error && 'border-[#ff6b5f]/60 focus:border-[#ff6b5f]/70 focus:ring-[#ff6b5f]/15',
          className,
        )}
        id={id}
        {...props}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ErrorMessage className="mt-2">{error}</ErrorMessage>
    </label>
  )
}
