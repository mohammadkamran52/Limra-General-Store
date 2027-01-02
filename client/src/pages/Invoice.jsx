import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { getSale } from '../api/sales'
import Button from '../components/ui/Button'
import EmptyState from '../components/ui/EmptyState'
import Skeleton from '../components/ui/Skeleton'
import { formatDateTime } from '../utils/date'
import { formatPaise } from '../utils/money'
import { formatQty } from '../utils/quantity'

function Row({ label, value, strong }) {
  return (
    <div className={`flex justify-between gap-3 ${strong ? 'text-xl font-bold' : ''}`}>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  )
}

export default function Invoice() {
  const { id } = useParams()
  const [reload, setReload] = useState(0)
  const [result, setResult] = useState(null)
  const key = JSON.stringify([id, reload])
  const loading = result?.key !== key
  const sale = loading ? null : result.sale

  useEffect(() => {
    let ignore = false
    getSale(id)
      .then(({ data }) => !ignore && setResult({ key, sale: data }))
      .catch((error) => !ignore && setResult({ key, error: error.message }))
    return () => { ignore = true }
  }, [key, id])

  // The browser uses the page title as the PDF file name.
  useEffect(() => {
    if (!sale) return
    const old = document.title
    document.title = `Invoice-${sale.invoiceNo}`
    return () => { document.title = old }
  }, [sale])

  if (loading) return <Skeleton className="mx-auto h-96 w-full max-w-2xl" />
  if (result.error) {
    return <EmptyState message={result.error} actionLabel="Try again"
      onAction={() => setReload((n) => n + 1)} />
  }

  const subtotalPaise = sale.items.reduce((total, item) => total + item.linePaise, 0)
  const duePaise = sale.totalPaise - sale.paidPaise

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex items-center justify-between gap-3 print:hidden">
        <Link to="/sales" className="inline-flex min-h-11 items-center font-semibold underline">
          All sales
        </Link>
        <Button onClick={() => window.print()}>Print or save PDF</Button>
      </div>

      <article className="space-y-4 rounded-3xl bg-white p-4 shadow-clay print:rounded-none print:p-0">
        <header className="text-center">
          <h1 className="text-2xl font-bold">Limra General Store</h1>
          <p>Invoice no. {sale.invoiceNo}</p>
          <p>{formatDateTime(sale.date)}</p>
          <p>Customer: {sale.customer?.name ?? 'Walk-in'}</p>
          {sale.status === 'cancelled' && (
            <p className="text-xl font-bold text-red-700">CANCELLED</p>
          )}
        </header>

        <table className="w-full text-base">
          <thead>
            <tr className="border-b border-slate-400 text-left">
              <th className="py-2">Item</th>
              <th className="px-1 py-2 text-right">Qty</th>
              <th className="px-1 py-2 text-right">Rate</th>
              <th className="py-2 text-right">Amount</th>
            </tr>
          </thead>
          <tbody>
            {sale.items.map((item, index) => (
              <tr key={index} className="break-inside-avoid border-b border-slate-200">
                <td className="py-2">{item.name}</td>
                <td className="whitespace-nowrap px-1 py-2 text-right">{formatQty(item.qtyMilli, item.unit)}</td>
                <td className="px-1 py-2 text-right">{formatPaise(item.pricePaise)}</td>
                <td className="py-2 text-right">{formatPaise(item.linePaise)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <dl className="ml-auto max-w-xs break-inside-avoid space-y-1">
          <Row label="Subtotal" value={formatPaise(subtotalPaise)} />
          {sale.discountPaise > 0 && <Row label="Discount" value={`- ${formatPaise(sale.discountPaise)}`} />}
          <Row label="Total" value={formatPaise(sale.totalPaise)} strong />
          <Row label={`Paid (${sale.method === 'upi' ? 'UPI' : 'Cash'})`} value={formatPaise(sale.paidPaise)} />
          {duePaise > 0 && <Row label="Udhaar on this bill" value={formatPaise(duePaise)} strong />}
        </dl>
      </article>
    </div>
  )
}
