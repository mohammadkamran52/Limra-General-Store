import { useEffect, useRef } from 'react'
import { formatPaise } from '../../utils/money'
import Button from '../ui/Button'
import Input from '../ui/Input'

function CartLine({ line, focus, onQty, onRemove, onEnter }) {
  const ref = useRef(null)

  // Jump to this quantity box when its product is added.
  useEffect(() => {
    if (focus?.id === line.productId) ref.current.select()
  }, [focus, line.productId])

  return (
    <li className="space-y-2 rounded-3xl bg-white p-4 shadow-clay">
      <div className="flex justify-between gap-3">
        <span className="font-semibold">{line.name}</span>
        <span className="font-semibold">{formatPaise(line.linePaise)}</span>
      </div>
      <p>{formatPaise(line.pricePaise)} / {line.unit}</p>
      <div className="flex items-start gap-3">
        <Input ref={ref} className="flex-1" label={`Quantity (${line.unit})`} inputMode="decimal"
          value={line.qtyText} error={line.error}
          onChange={(event) => onQty(line.productId, event.target.value)}
          onKeyDown={(event) => event.key === 'Enter' && onEnter()} />
        <Button variant="secondary" className="mt-8" onClick={() => onRemove(line.productId)}
          aria-label={`Remove ${line.name}`}>
          Remove
        </Button>
      </div>
    </li>
  )
}

export default function Cart({ lines, ...props }) {
  if (!lines.length) {
    return <p className="rounded-3xl bg-white p-6 text-center shadow-clay">Cart is empty. Search and add a product.</p>
  }
  return (
    <ul className="space-y-3">
      {lines.map((line) => <CartLine key={line.productId} line={line} {...props} />)}
    </ul>
  )
}
