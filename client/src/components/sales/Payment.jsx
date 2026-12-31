import { useEffect, useState } from 'react'
import { listCustomers } from '../../api/customers'
import { formatPaise } from '../../utils/money'
import useDebouncedValue from '../../utils/useDebouncedValue'
import Button from '../ui/Button'
import Input from '../ui/Input'
import Modal from '../ui/Modal'
import Skeleton from '../ui/Skeleton'
import NewCustomer from './NewCustomer'

function Choice({ label, options, value, onChange }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-3">
      {options.map(([id, text]) => (
        <Button key={id} variant={value === id ? 'primary' : 'secondary'} aria-pressed={value === id}
          onClick={() => onChange(id)}>
          {text}
        </Button>
      ))}
    </div>
  )
}

function CustomerPicker({ customer, onPick, error }) {
  const [search, setSearch] = useState('')
  const [reload, setReload] = useState(0)
  const [adding, setAdding] = useState(false)
  const [result, setResult] = useState(null)
  const query = useDebouncedValue(search.trim())
  const key = JSON.stringify([query, reload])

  useEffect(() => {
    let ignore = false
    listCustomers({ search: query, pageSize: 5 })
      .then(({ data }) => !ignore && setResult({ key, data }))
      .catch((e) => !ignore && setResult({ key, error: e.message }))
    return () => { ignore = true }
  }, [key, query])

  if (customer) {
    return (
      <p className="flex items-center justify-between gap-3">
        <span>Customer: <strong>{customer.name}</strong></span>
        <Button variant="secondary" onClick={() => onPick(null)}>Change</Button>
      </p>
    )
  }
  return (
    <div className="space-y-2">
      <Input label="Search customer (name or phone)" type="search" value={search} error={error}
        onChange={(event) => setSearch(event.target.value)} />
      {result?.key !== key ? <Skeleton /> : result.error ? (
        <Button variant="secondary" onClick={() => setReload((n) => n + 1)}>{result.error}. Try again</Button>
      ) : !result.data.length ? <p>No customer found.</p> : (
        <ul className="space-y-2">
          {result.data.map((c) => (
            <li key={c.id}>
              <Button variant="secondary" className="w-full" onClick={() => onPick(c)}>
                {c.name}, {c.phone}
              </Button>
            </li>
          ))}
        </ul>
      )}
      <Button className="w-full" onClick={() => setAdding(true)}>Create new customer</Button>
      <Modal open={adding} title="New customer" onClose={() => setAdding(false)}>
        {adding && (
          <NewCustomer initialText={search.trim()}
            onSaved={(saved) => { setAdding(false); onPick(saved) }} />
        )}
      </Modal>
    </div>
  )
}

export default function Payment({ form, onChange, bill, errors }) {
  const set = (field) => (value) => onChange(field, value)
  const type = (field) => (event) => onChange(field, event.target.value)

  return (
    <section className="space-y-4 rounded-3xl bg-white p-4 shadow-clay">
      <Input label="Discount (₹)" inputMode="decimal" value={form.discount}
        onChange={type('discount')} error={errors.discount} />
      <p className="text-2xl font-bold">Total {formatPaise(bill.totalPaise)}</p>
      <Choice label="Payment type" value={form.mode} onChange={set('mode')}
        options={[['full', 'Paid in full'], ['credit', 'Udhaar / part paid']]} />
      <Choice label="Payment method" value={form.method} onChange={set('method')}
        options={[['cash', 'Cash'], ['upi', 'UPI']]} />
      {form.mode === 'credit' && (
        <>
          <Input label="Paid now (₹)" inputMode="decimal" value={form.paid}
            onChange={type('paid')} error={errors.paid} />
          <p className="font-semibold text-red-700">Udhaar: {formatPaise(bill.balancePaise)}</p>
          <CustomerPicker customer={form.customer} onPick={set('customer')} error={errors.customer} />
        </>
      )}
    </section>
  )
}
