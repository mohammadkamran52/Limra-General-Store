import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { listSales } from '../api/sales'
import EmptyState from '../components/ui/EmptyState'
import Input from '../components/ui/Input'
import Pagination from '../components/ui/Pagination'
import Skeleton from '../components/ui/Skeleton'
import Table from '../components/ui/Table'
import { formatDateTime } from '../utils/date'
import { formatPaise } from '../utils/money'

const pageSize = 20

const columns = [
  {
    key: 'invoiceNo',
    label: 'Invoice',
    render: (s) => (
      <Link to={`/sales/${s.id}`} aria-label={`Open invoice ${s.invoiceNo}`}
        className="inline-flex min-h-11 items-center font-semibold text-accent underline">
        No. {s.invoiceNo}
      </Link>
    ),
  },
  { key: 'date', label: 'Date', render: (s) => formatDateTime(s.date) },
  { key: 'customer', label: 'Customer', render: (s) => s.customer?.name ?? 'Walk-in' },
  { key: 'total', label: 'Total', render: (s) => formatPaise(s.totalPaise) },
  {
    key: 'status',
    label: 'Status',
    render: (s) => {
      if (s.status === 'cancelled') return <span className="font-semibold text-red-700">Cancelled</span>
      const due = s.totalPaise - s.paidPaise
      return due > 0
        ? <span className="whitespace-nowrap font-semibold text-red-700">Udhaar {formatPaise(due)}</span>
        : 'Paid'
    },
  },
]

export default function Sales() {
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [page, setPage] = useState(1)
  const [reload, setReload] = useState(0)
  const [result, setResult] = useState(null)
  const navigate = useNavigate()
  const key = JSON.stringify([from, to, page, reload])
  const loading = result?.key !== key
  const wrongDates = from && to && from > to

  useEffect(() => {
    let ignore = false // drop answers that arrive late
    listSales({ from, to, page, pageSize })
      .then(({ data, meta }) => !ignore && setResult({ key, data, meta }))
      .catch((error) => !ignore && setResult({ key, error: error.message }))
    return () => { ignore = true }
  }, [key, from, to, page])

  function changeDates(nextFrom, nextTo) {
    setFrom(nextFrom)
    setTo(nextTo)
    setPage(1)
  }

  function renderList() {
    if (wrongDates) return <p role="alert" className="text-red-700">“From” is after “To”.</p>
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
      return from || to
        ? <EmptyState message="No sales on these dates." actionLabel="Show all sales"
            onAction={() => changeDates('', '')} />
        : <EmptyState message="No sales yet." actionLabel="New sale"
            onAction={() => navigate('/sales/new')} />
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
      <h1 className="text-2xl font-bold">Sales</h1>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Input label="From" type="date" value={from}
          onChange={(event) => changeDates(event.target.value, to)} />
        <Input label="To" type="date" value={to}
          onChange={(event) => changeDates(from, event.target.value)} />
      </div>
      {renderList()}
    </div>
  )
}
