import { useState } from 'react'
import { createCustomer } from '../../api/customers'
import Button from '../ui/Button'
import Input from '../ui/Input'

// The form inside the "New customer" pop-up.
export default function NewCustomer({ initialText, onSaved }) {
  const isNumber = /^\d+$/.test(initialText)
  const [form, setForm] = useState({
    name: isNumber ? '' : initialText,
    phone: isNumber ? initialText : '',
    address: '',
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  const type = (field) => (event) => setForm((old) => ({ ...old, [field]: event.target.value }))

  async function handleSubmit(event) {
    event.preventDefault()
    if (saving) return
    setSaving(true)
    setError(null)
    try {
      const { data } = await createCustomer(form)
      onSaved(data)
    } catch (e) {
      setError(e)
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <Input label="Name" autoFocus value={form.name} onChange={type('name')} error={error?.fields?.name} />
      <Input label="Phone (10 digits, optional)" type="tel" inputMode="numeric" value={form.phone}
        onChange={type('phone')} error={error?.fields?.phone} />
      <Input label="Address (optional)" value={form.address} onChange={type('address')} />
      {error && <p role="alert" className="text-red-700">{error.message}</p>}
      <Button type="submit" className="w-full" disabled={saving}>
        {saving ? 'Saving…' : 'Save customer'}
      </Button>
    </form>
  )
}
