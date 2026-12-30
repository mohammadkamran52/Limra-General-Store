import { useEffect, useState } from 'react'
import { listProducts } from '../api/products'
import ProductForm from '../components/products/ProductForm'
import Button from '../components/ui/Button'
import EmptyState from '../components/ui/EmptyState'
import Input from '../components/ui/Input'
import Modal from '../components/ui/Modal'
import Pagination from '../components/ui/Pagination'
import Skeleton from '../components/ui/Skeleton'
import Table from '../components/ui/Table'
import { formatPaise } from '../utils/money'
import { formatQty } from '../utils/quantity'
import useDebouncedValue from '../utils/useDebouncedValue'

const pageSize = 20

export default function Products() {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [reload, setReload] = useState(0)
  const [result, setResult] = useState(null)
  const [editing, setEditing] = useState(null) // null = closed; { product: null } = new
  const [notice, setNotice] = useState('')
  const query = useDebouncedValue(search.trim())
  const key = JSON.stringify([query, page, reload])
  const loading = result?.key !== key

  useEffect(() => {
    let ignore = false // drop answers that arrive late
    listProducts({ search: query, page, pageSize })
      .then(({ data, meta }) => !ignore && setResult({ key, data, meta }))
      .catch((error) => !ignore && setResult({ key, error: error.message }))
    return () => { ignore = true }
  }, [key, query, page])

  function changeSearch(value) {
    setSearch(value)
    setPage(1)
  }

  function openForm(product) {
    setNotice('')
    setEditing({ product })
  }

  function handleSaved(target, saved) {
    // If the form was closed and another one opened, leave the new one open.
    setEditing((current) => (current === target ? null : current))
    setNotice(`Saved ${saved.name}`)
    setReload((n) => n + 1)
  }

  const columns = [
    { key: 'name', label: 'Name' },
    { key: 'category', label: 'Category' },
    { key: 'price', label: 'Price', render: (p) => `${formatPaise(p.sellingPricePaise)} / ${p.unit}` },
    {
      key: 'stock',
      label: 'Stock',
      render: (p) => (
        <span className="whitespace-nowrap">
          {formatQty(p.stockMilli, p.unit)}
          {p.stockMilli <= p.reorderLevelMilli && (
            <span className="ml-2 font-semibold text-amber-700">Low stock</span>
          )}
        </span>
      ),
    },
    {
      key: 'actions',
      label: '',
      render: (p) => (
        <Button variant="secondary" disabled={loading} onClick={() => openForm(p)}
          aria-label={`Edit ${p.name}`}>
          Edit
        </Button>
      ),
    },
  ]

  function renderList() {
    if (!result || (loading && result.error)) {
      return (
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((n) => <Skeleton key={n} className="h-16 w-full" />)}
        </div>
      )
    }
    if (result.error) {
      return <EmptyState message={result.error} actionLabel="Try again"
        onAction={() => setReload((n) => n + 1)} />
    }
    if (!result.data.length) {
      return query
        ? <EmptyState message={`No products match “${query}”.`} actionLabel="Clear search"
            onAction={() => changeSearch('')} />
        : <EmptyState message="No products yet." actionLabel="Add product"
            onAction={() => openForm(null)} />
    }
    return (
      <div aria-busy={loading} className={`space-y-4 ${loading ? 'opacity-60' : ''}`}>
        <Table columns={columns} rows={result.data} />
        <Pagination page={result.meta.page} pageSize={result.meta.pageSize}
          total={result.meta.total} onPageChange={setPage} />
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Products</h1>
        <Button onClick={() => openForm(null)}>Add product</Button>
      </div>
      <Input label="Search by name" type="search" value={search}
        onChange={(event) => changeSearch(event.target.value)} />
      <p role="status">{notice}</p>
      {renderList()}
      <Modal open={editing !== null} title={editing?.product ? 'Edit product' : 'Add product'}
        onClose={() => setEditing(null)}>
        {editing && (
          <ProductForm product={editing.product}
            onSaved={(saved) => handleSaved(editing, saved)} />
        )}
      </Modal>
    </div>
  )
}
