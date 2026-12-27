import { useEffect, useId, useRef } from 'react'
import Button from './Button'

export default function Modal({ open, title, onClose, children }) {
  const ref = useRef(null)
  const titleId = useId()

  useEffect(() => {
    const d = ref.current
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby={titleId}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-3xl bg-white p-5 shadow-clay backdrop:bg-black/40"
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 id={titleId} className="text-xl font-bold">{title}</h2>
        <Button variant="secondary" onClick={onClose}>Close</Button>
      </div>
      {children}
    </dialog>
  )
}