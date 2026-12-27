import Button from './Button'

export default function EmptyState({ message, actionLabel, onAction }) {
  return (
    <div className="rounded-3xl bg-white p-8 text-center shadow-clay">
      <p className="mb-4">{message}</p>
      {actionLabel && <Button onClick={onAction}>{actionLabel}</Button>}
    </div>
  )
}