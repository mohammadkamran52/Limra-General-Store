import { useId, useState } from 'react'
import Button from '../ui/Button'
import Input from '../ui/Input'
import { createProduct, updateProduct } from '../../api/products'
import { paiseToInput, rupeesToPaise } from '../../utils/money'
import { qtyToMilli } from '../../utils/quantity'

export default function ProductForm({ product, onSaved }) {
  const unitId = useId()
  const [values, setValues] = useState({
    name: product?.name ?? '',
    category: product?.category ?? '',
    unit: product?.unit ?? 'piece',
    price: product ? paiseToInput(product.sellingPricePaise) : '',
    reorder: product ? String(product.reorderLevelMilli / 1000) : '',
  })
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)
  const unitLocked = product?.stockMilli > 0

  const set = (field) => (event) => setValues({ ...values, [field]: event.target.value })

  async function handleSubmit(event) {
    event.preventDefault()
    if (saving) return

    const sellingPricePaise = rupeesToPaise(values.price)
    const reorderLevelMilli = qtyToMilli(values.reorder, values.unit)
    const found = {}
    if (!values.name.trim()) found.name = 'Enter a name'
    if (!values.category.trim()) found.category = 'Enter a category'
    if (!sellingPricePaise) found.sellingPricePaise = 'Enter a price above 0, like 60 or 60.50'
    if (reorderLevelMilli === null) {
      found.reorderLevelMilli =
        values.unit === 'piece' ? 'Enter a whole number' : 'Enter a number, like 5 or 2.5'
    }
    setErrors(found)
    setMessage('')
    if (Object.keys(found).length) return

    const input = {
      name: values.name.trim(),
      category: values.category.trim(),
      unit: values.unit,
      sellingPricePaise,
      reorderLevelMilli,
    }
    setSaving(true)
    try {
      const { data } = product
        ? await updateProduct(product.id, input)
        : await createProduct(input)
      onSaved(data)
    } catch (error) {
      setErrors(error.fields ?? {})
      setMessage(error.message)
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <Input label="Name" value={values.name} onChange={set('name')} error={errors.name} autoFocus />
      <Input label="Category" value={values.category} onChange={set('category')} error={errors.category} />
      <div>
        <label htmlFor={unitId} className="mb-1 block font-medium">Unit</label>
        <select
          id={unitId}
          value={values.unit}
          onChange={set('unit')}
          disabled={unitLocked}
          className="min-h-11 w-full rounded-2xl bg-white px-4 shadow-clay-in focus:outline-3 focus:outline-accent disabled:opacity-50"
        >
          <option value="piece">piece</option>
          <option value="kg">kg</option>
          <option value="litre">litre</option>
        </select>
        {unitLocked && <p className="mt-1 text-base">Unit can’t change while there is stock.</p>}
        {errors.unit && <p className="mt-1 text-base text-red-700">{errors.unit}</p>}
      </div>
      <Input label="Selling price (₹ per unit)" inputMode="decimal" value={values.price}
        onChange={set('price')} error={errors.sellingPricePaise} />
      <Input label="Warn when stock is at or below" inputMode="decimal" value={values.reorder}
        onChange={set('reorder')} error={errors.reorderLevelMilli} />
      {message && <p role="alert" className="text-red-700">{message}</p>}
      <Button type="submit" disabled={saving} className="w-full">
        {saving ? 'Saving…' : 'Save product'}
      </Button>
    </form>
  )
}
