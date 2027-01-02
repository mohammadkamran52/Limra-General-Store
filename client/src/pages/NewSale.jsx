import { useRef, useState } from 'react'
import { createSale } from '../api/sales'
import Cart from '../components/sales/Cart'
import Payment from '../components/sales/Payment'
import ProductSearch from '../components/sales/ProductSearch'
import Button from '../components/ui/Button'
import { formatPaise, lineTotalPaise, rupeesToPaise } from '../utils/money'
import { formatQty, qtyToMilli } from '../utils/quantity'
import { Link } from 'react-router'

const emptyForm = { mode: 'full', method: 'cash', discount: '', paid: '', customer: null }
const toPaise = (text) => (text.trim() ? rupeesToPaise(text) : 0)

function checkLine(line) {
  const qtyMilli = qtyToMilli(line.qtyText, line.unit)
  let error
  if (!qtyMilli) error = line.unit === 'piece' ? 'Enter a whole number above 0' : 'Enter a quantity, like 1.5'
  else if (qtyMilli > line.stockMilli) error = `Only ${formatQty(line.stockMilli, line.unit)} in stock`
  return { ...line, qtyMilli, error, linePaise: qtyMilli ? lineTotalPaise(line.pricePaise, qtyMilli) : 0 }
}

export default function NewSale() {
  const [cart, setCart] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [focus, setFocus] = useState(null)
  const [tried, setTried] = useState(false)
  const [saving, setSaving] = useState(false)
  const [pending, setPending] = useState(null) // { body, key } not yet confirmed
  const [message, setMessage] = useState('')
  const [notice, setNotice] = useState('')
  const [savedId, setSavedId] = useState(null)
  const [saleCount, setSaleCount] = useState(0)
  const searchRef = useRef(null)

  const lines = cart.map(checkLine)
  const sumPaise = lines.reduce((total, line) => total + line.linePaise, 0)
  const discountPaise = toPaise(form.discount)
  const discountOk = discountPaise !== null && discountPaise <= sumPaise
  const totalPaise = sumPaise - (discountOk ? discountPaise : 0)
  const paidPaise = form.mode === 'full' ? totalPaise : toPaise(form.paid)
  const paidOk = paidPaise !== null && paidPaise <= totalPaise
  const balancePaise = paidOk ? totalPaise - paidPaise : totalPaise
  const customer = form.mode === 'credit' ? form.customer : null

  const errors = {
    discount: discountOk ? undefined : 'Enter an amount up to the bill total',
    paid: paidOk ? undefined : 'Enter an amount up to the total',
    customer: tried && balancePaise > 0 && !customer ? 'Choose a customer for udhaar' : undefined,
  }
  const valid = lines.length > 0 && lines.every((l) => !l.error) && discountOk && paidOk &&
    (balancePaise === 0 || customer)

  function addProduct(product) {
    setNotice('')
    setSavedId(null)
    const details = {
      productId: product.id, name: product.name, unit: product.unit,
      pricePaise: product.sellingPricePaise, stockMilli: product.stockMilli,
    }
    setCart((old) => old.some((l) => l.productId === product.id)
      ? old.map((l) => (l.productId === product.id ? { ...l, ...details } : l))
      : [...old, { ...details, qtyText: product.unit === 'piece' ? '1' : '' }])
    setFocus({ id: product.id })
  }

  const setQty = (id, qtyText) =>
    setCart((old) => old.map((l) => (l.productId === id ? { ...l, qtyText } : l)))
  const remove = (id) => setCart((old) => old.filter((l) => l.productId !== id))
  const change = (field, value) => setForm((old) => ({ ...old, [field]: value }))

  async function save() {
    if (saving) return
    setTried(true)
    if (!pending && !valid) return setMessage('Please check the bill')

    // A retry must send the same body with the same key.
    const attempt = pending ?? {
      key: crypto.randomUUID(),
      body: {
        customerId: customer?.id ?? null,
        items: lines.map(({ productId, qtyMilli }) => ({ productId, qtyMilli })),
        discountPaise, paidPaise, method: form.method,
      },
    }
    setPending(attempt)
    setSaving(true)
    setMessage('')
    try {
      const { data } = await createSale(attempt.body, attempt.key)
      setNotice(`Saved invoice ${data.invoiceNo}: ${formatPaise(data.totalPaise)}`)
      setSavedId(data.id)
      setCart([])
      setForm(emptyForm)
      setFocus(null)
      setTried(false)
      setPending(null)
      setSaleCount((n) => n + 1) // fresh search, with new stock
    } catch (error) {
      if (error.status && error.status < 500) {
        setPending(null) // the server clearly refused it
        setMessage(error.message)
      } else {
        setMessage('Not confirmed. The bill may be saved. Press Try again. If you leave this page, check Sales first.')
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">New sale</h1>
      <p role="status" className="font-semibold">
        {notice}
        {savedId && <Link to={`/sales/${savedId}`} className="ml-3 underline">Open invoice</Link>}
      </p>
      <fieldset disabled={saving || pending !== null} className="grid min-w-0 gap-4 lg:grid-cols-2 lg:items-start">
        <div className="min-w-0 space-y-4">
          <ProductSearch key={saleCount} inputRef={searchRef} onAdd={addProduct} />
          <Cart lines={lines} focus={focus} onQty={setQty} onRemove={remove}
            onEnter={() => searchRef.current.focus()} />
        </div>
        <Payment form={form} onChange={change} errors={errors}
          bill={{ totalPaise, balancePaise }} />
      </fieldset>
      {message && <p role="alert" className="text-red-700">{message}</p>}
      <Button className="w-full" disabled={saving} onClick={save}>
        {saving ? 'Saving…' : pending ? 'Try again' : 'Save bill'}
      </Button>
    </div>
  )
}
