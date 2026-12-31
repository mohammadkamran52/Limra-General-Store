import { useEffect, useState } from 'react'
import { listProducts } from '../../api/products'
import { formatPaise } from '../../utils/money'
import { formatQty } from '../../utils/quantity'
import useDebouncedValue from '../../utils/useDebouncedValue'
import Button from '../ui/Button'
import Input from '../ui/Input'
import Skeleton from '../ui/Skeleton'

const usable = (p) => p.active && p.stockMilli > 0

export default function ProductSearch({ inputRef, onAdd }) {
  const [search, setSearch] = useState('')
  const [reload, setReload] = useState(0)
  const [result, setResult] = useState(null)
  const query = useDebouncedValue(search.trim())
  const key = JSON.stringify([query, reload])
  const fresh = result?.key === key && query === search.trim()

  useEffect(() => {
    let ignore = false // drop answers that arrive late
    listProducts({ search: query, pageSize: 8 })
      .then(({ data }) => !ignore && setResult({ key, data }))
      .catch((error) => !ignore && setResult({ key, error: error.message }))
    return () => { ignore = true }
  }, [key, query])

  function add(product) {
    setSearch('')
    onAdd(product)
  }

  function handleKeyDown(event) {
    if (event.key !== 'Enter') return
    event.preventDefault()
    const first = fresh && result.data?.find(usable)
    if (first) add(first)
  }

  function renderResults() {
    if (!fresh) return <Skeleton className="h-40 w-full" />
    if (result.error) {
      return (
        <p role="alert">{result.error}{' '}
          <Button variant="secondary" onClick={() => setReload((n) => n + 1)}>Try again</Button>
        </p>
      )
    }
    if (!result.data.length) return <p>No products match. Check the spelling.</p>
    return (
      <ul className="max-h-72 space-y-2 overflow-y-auto p-1">
        {result.data.map((p) => (
          <li key={p.id} className="flex items-center justify-between gap-3 rounded-2xl bg-white p-3 shadow-clay">
            <span>
              <span className="block font-semibold">{p.name}</span>
              {formatPaise(p.sellingPricePaise)} / {p.unit}, stock {formatQty(p.stockMilli, p.unit)}
            </span>
            <Button variant="secondary" disabled={!usable(p)} onClick={() => add(p)} aria-label={`Add ${p.name}`}>
              {!p.active ? 'Not sold' : p.stockMilli > 0 ? 'Add' : 'No stock'}
            </Button>
          </li>
        ))}
      </ul>
    )
  }

  return (
    <div className="space-y-3">
      <Input ref={inputRef} label="Search product" type="search" value={search} autoFocus
        onChange={(event) => setSearch(event.target.value)} onKeyDown={handleKeyDown} />
      {renderResults()}
    </div>
  )
}
