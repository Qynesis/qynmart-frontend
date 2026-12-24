import { useState } from 'react'
import { Check, MapPin, Pencil, Plus, Trash2 } from 'lucide-react'
import { ADDRESS_LIMIT, updateAddresses } from '../lib/shop'
import { DISTRICTS } from '../lib/seed'
import { PHONE } from '../lib/format'
import { Button, Field, Panel, Tick } from './ui'
import Select from './Select'

function AddressForm({ initial, isDefault, onSave, onCancel }) {
  const [district, setDistrict] = useState(initial.district)
  const [primary, setPrimary] = useState(isDefault)

  function submit(e) {
    e.preventDefault()
    const form = e.currentTarget
    const values = Object.fromEntries(new FormData(form))
    for (const key of ['name', 'phone', 'address']) {
      values[key] = values[key].trim()
      const field = form.elements[key]
      if (!values[key] || (key === 'address' && values[key].length < 8) ||
          (key === 'phone' && !PHONE.test(values[key]))) {
        field.setCustomValidity({
          name: 'Enter the recipient’s name.',
          phone: 'Enter an 11-digit mobile number, like 01712345678.',
          address: 'Include your house, road and area (at least 8 characters).',
        }[key])
        field.reportValidity()
        return
      }
    }
    onSave({ ...values, district }, primary)
  }

  return (
    <form onSubmit={submit} onInput={e => e.target.setCustomValidity('')}
      className="grid gap-4 rounded-lg bg-white p-5 md:grid-cols-2 md:p-7">
      <Field label="Recipient name">{f =>
        <input {...f} name="name" autoComplete="name" defaultValue={initial.name} required maxLength={80} />}
      </Field>
      <Field label="Mobile number">{f =>
        <input {...f} type="tel" name="phone" autoComplete="tel-national" defaultValue={initial.phone} required placeholder="01712345678" />}
      </Field>
      <Field label="District">{f =>
        <Select {...f} value={district} onChange={e => setDistrict(e.target.value)} placeholder="Search districts">
          {DISTRICTS.map(d => <option key={d}>{d}</option>)}
        </Select>}
      </Field>
      <Field label="Address">{f =>
        <input {...f} name="address" autoComplete="street-address" placeholder="House, road, area"
          defaultValue={initial.address} required maxLength={250} />}
      </Field>
      <div className="flex flex-wrap items-center justify-between gap-3 md:col-span-2">
        {!isDefault && <Tick checked={primary} onChange={setPrimary}>Make default</Tick>}
        <div className="ml-auto flex flex-wrap gap-2">
          <Button look="plain" onClick={onCancel}>Cancel</Button>
          <Button type="submit">Save address</Button>
        </div>
      </div>
    </form>
  )
}

export default function AddressBook({ profile, district }) {
  const addresses = profile.addresses ?? []
  const [editing, setEditing] = useState(null)
  const [removing, setRemoving] = useState(null)
  const adding = editing === addresses.length
  const remaining = index => addresses.filter((_, i) => i !== index)

  function save(address, primary) {
    const next = remaining(editing)
    next.splice(primary ? 0 : editing, 0, address)
    updateAddresses(next)
    setEditing(null)
  }

  return (
    <section id="addresses" className="mt-8 scroll-mt-8">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-semibold">
          {editing === null ? 'Delivery addresses' : adding ? 'Add address' : 'Edit address'}
          <span className="ml-3 text-sm font-medium text-soft">{addresses.length} / {ADDRESS_LIMIT}</span>
        </h2>
        {editing === null && addresses.length < ADDRESS_LIMIT && (
          <Button onClick={() => setEditing(addresses.length)}><Plus size={18} /> Add address</Button>
        )}
      </div>
      {editing !== null ? (
        <AddressForm initial={addresses[editing] ?? { name: profile.name, district }}
          isDefault={editing === 0} onSave={save} onCancel={() => setEditing(null)} />
      ) : !addresses.length ? (
        <div className="flex items-center gap-3 rounded-lg bg-white p-6 text-soft">
          <MapPin className="shrink-0 text-leaf" />
          Save up to three addresses for faster checkout.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {addresses.map((entry, i) => (
            <article key={i} className="flex min-w-0 flex-col rounded-lg bg-white p-5 wrap-anywhere md:p-6">
              <div className="flex flex-wrap items-center gap-2">
                <MapPin size={19} className="text-leaf" />
                <h3 className="text-lg font-semibold">{entry.district}</h3>
                {i === 0 && <span className="ml-auto flex items-center gap-1 rounded-full bg-canvas px-3 py-1 text-sm text-leaf"><Check size={15} />Default</span>}
              </div>
              <p className="mt-3">{entry.address}</p>
              <p className="my-3 text-sm text-soft">{entry.name} · {entry.phone}</p>
              <div className="mt-auto flex flex-wrap items-center gap-3 border-t border-line pt-2 text-sm font-semibold">
                <button className="flex min-h-11 items-center gap-2" onClick={() => setEditing(i)}><Pencil size={16} />Edit</button>
                {i > 0 && <button className="min-h-11 text-leaf" onClick={() => updateAddresses([entry, ...remaining(i)])}>Make default</button>}
                <button aria-label={'Remove address in ' + entry.district} className="ml-auto grid size-11 place-items-center text-soft hover:text-bad" onClick={() => setRemoving(i)}>
                  <Trash2 size={18} />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
      {removing !== null && (
        <Panel title="Remove address?" onClose={() => setRemoving(null)}>
          <p className="wrap-anywhere">{addresses[removing].address}, {addresses[removing].district}</p>
          <div className="mt-5 flex justify-end gap-3">
            <Button look="plain" onClick={() => setRemoving(null)}>Cancel</Button>
            <Button look="danger" onClick={() => {
              setRemoving(null)
              updateAddresses(remaining(removing))
            }}>Remove</Button>
          </div>
        </Panel>
      )}
    </section>
  )
}
