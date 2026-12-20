import { useId } from 'react'

export default function InputField({ label, error, ...props }) {
  const inputId = useId()
  const errorId = `${inputId}-error`
  const hasError = Boolean(error)

  return (
    <div className="input-field">
      <label htmlFor={inputId} className="input-label">
        {label}
      </label>
      <input
        id={inputId}
        className={hasError ? 'input-control input-invalid' : 'input-control'}
        aria-invalid={hasError}
        aria-describedby={hasError ? errorId : undefined}
        {...props}
      />
      {hasError && (
        <p id={errorId} role="alert" className="field-error">
          {error}
        </p>
      )}
    </div>
  )
}
