import { useId } from 'react'

export default function Input({ label, error, className = '', ...props }) {
  const id = useId()
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1 block font-medium">{label}</label>
      <input
        {...props}
        id={id}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`min-h-11 w-full rounded-2xl bg-white px-4 shadow-clay-in focus:outline-3 focus:outline-accent ${error ? 'outline-2 outline-red-700' : ''}`}
      />
      {error && <p id={`${id}-error`} className="mt-1 text-base text-red-700">{error}</p>}
    </div>
  )
}