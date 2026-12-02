import type { ReactNode } from 'react'

type FormFieldProps = {
  id: string
  label: string
  required?: boolean
  hint?: string
  error?: string
  charCounter?: string
  children: ReactNode
}

export function FormField({ id, label, required, hint, error, charCounter, children }: FormFieldProps) {
  const errorId = `${id}-error`
  const hasError = Boolean(error)

  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-sm font-medium">
          {label}
          {required && <span className="text-red-600"> *</span>}
        </label>
        {charCounter && <span className="text-xs text-slate-400">{charCounter}</span>}
      </div>
      {children}
      {hasError ? (
        <p id={errorId} className="mt-1 text-xs text-red-600">
          {error}
        </p>
      ) : (
        hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>
      )}
    </div>
  )
}
