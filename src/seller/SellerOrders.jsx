import Select from '../components/Select'
import { useState } from 'react'
import { Photo } from '../components/Photo'
import { Button, Empty, Field, Panel, Row, Status } from '../components/ui'
import { dayTime, plural, taka } from '../lib/format'
import { COURIERS } from '../lib/seed'
import { productOf, updateOrder, useShop } from '../lib/shop'

const STATUS = {
  new: ['wait', 'To accept'], accepted: ['wait', 'To send'], shipped: ['good', 'On its way'], delivered: ['good', 'Delivered'],
  return_requested: ['bad', 'Return asked for'], cancelled: ['off', 'Cancelled'], returned: ['off', 'Returned'],
}
const GROUPS = [
  ['open', 'To do', ['new', 'accepted', 'return_requested']],
  ['sent', 'On the way', ['shipped']],
  ['done', 'Finished', ['delivered', 'cancelled', 'returned']],
]

export default function SellerOrders({ store, netOf }) {
  const s = useShop()
  const [group, setGroup] = useState('open')
  const [openNo, setOpenNo] = useState(null)
  const mine = s.orders.filter((o) => o.store === store.id)
  const inGroup = (key) => mine.filter((o) => GROUPS.find((g) => g[0] === key)[2].includes(o.status))
  const orders = inGroup(group)
  const open = mine.find((o) => o.no === openNo)
  return (
    <>
      <h1 className="font-semibold text-4xl">Orders</h1>
      <div className="mt-5 flex gap-6 border-b border-line" role="group" aria-label="Show">
        {GROUPS.map(([key, label]) => <button key={key} type="button" aria-pressed={group === key} onClick={() => setGroup(key)} className="-mb-px min-h-11 border-b border-transparent aria-pressed:border-leaf aria-pressed:font-semibold">{label} <span className="figures text-soft">{inGroup(key).length}</span></button>)}
      </div>
      {orders.length ? (
        <ul className="divide-y divide-line">
          {orders.map((o) => (
            <li key={o.no}>
              <button type="button" onClick={() => setOpenNo(o.no)} className="group flex w-full flex-wrap items-center gap-x-5 gap-y-1 py-4 text-left">
                <Photo photos={productOf(s, o.lines[0].productId)?.photos} className="size-12 shrink-0" />
                <span className="min-w-44 flex-1"><span className="block font-semibold group-hover:underline">{o.lines.map((l) => `${l.qty} × ${l.title}`).join(', ')}</span><span className="block text-base text-soft">{o.customer.name}, {o.customer.district}. {dayTime(o.placedAt)}</span></span>
                <Status tone={STATUS[o.status][0]}>{STATUS[o.status][1]}</Status>
                <span className="figures w-20 text-right font-semibold">{taka(o.total)}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : <Empty title="No orders here" text={group === 'open' ? 'New orders show up here as soon as someone buys.' : undefined} />}
      {open && <Details key={open.no} order={open} store={store} net={netOf(s, open)} onClose={() => setOpenNo(null)} />}
    </>
  )
}

function Details({ order, store, net, onClose }) {
  const [courier, setCourier] = useState(COURIERS[0])
  const [tracking, setTracking] = useState('')
  const [reason, setReason] = useState('')
  const [refusing, setRefusing] = useState(false)
  const go = (patch) => updateOrder(order.no, patch)
  return (
    <Panel side title={order.no} onClose={onClose}>
      <div className="space-y-6">
        <Status tone={STATUS[order.status][0]}>{STATUS[order.status][1]}</Status>
        <ul className="space-y-2">{order.lines.map((l) => <li key={l.productId + l.size} className="flex justify-between gap-4"><span>{l.qty} × {l.title}{l.size && `, size ${l.size}`}</span><span className="figures">{taka(l.qty * l.price)}</span></li>)}</ul>
        <dl className="space-y-1.5"><Row label="Fees">{taka(net - order.total)}</Row><Row label="Yours" strong>{taka(net)}</Row></dl>
        <address className="not-italic"><p className="font-semibold">{order.customer.name}</p><p><a href={`tel:${order.customer.phone}`} className="text-leaf underline">{order.customer.phone}</a></p><p>{order.customer.address}, {order.customer.district}</p><p className="text-soft">{order.payment === 'cod' ? 'Pays the courier on delivery' : 'Paid online'}</p></address>
        {store.qynpos && order.status !== 'delivered' && <p className="rounded-md bg-rail p-3 text-base">This order is in QynPOS too. Accept it in one place; the other follows.</p>}

        {order.status === 'new' && !refusing && <div className="flex gap-3"><Button className="flex-1" onClick={() => go({ status: 'accepted' })}>Accept order</Button><Button look="danger" onClick={() => setRefusing(true)}>Can't send it</Button></div>}
        {refusing && order.status === 'new' && (
          <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); go({ status: 'cancelled', reason }) }}>
            <Field label="Why not?" hint="The customer sees this.">{(f) => <input {...f} autoFocus required maxLength={120} value={reason} onChange={(e) => setReason(e.target.value)} />}</Field>
            <div className="flex gap-3"><Button type="submit" look="danger">Cancel the order</Button><Button look="quiet" onClick={() => setRefusing(false)}>Keep it</Button></div>
          </form>
        )}
        {order.status === 'accepted' && (
          <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); go({ status: 'shipped', courier, tracking }) }}>
            <Field label="Courier">{(f) => <Select {...f} value={courier} onChange={(e) => setCourier(e.target.value)}>{COURIERS.map((c) => <option key={c}>{c}</option>)}</Select>}</Field>
            <Field label="Tracking number (optional)">{(f) => <input {...f} value={tracking} onChange={(e) => setTracking(e.target.value)} />}</Field>
            <Button type="submit" className="w-full">Mark as sent</Button>
          </form>
        )}
        {order.status === 'shipped' && <><p>{order.courier} {order.tracking}</p><Button look="plain" className="w-full" onClick={() => go({ status: 'delivered' })}>Mark as delivered</Button></>}
        {order.status === 'return_requested' && <><p>The customer is sending back {plural(order.lines.reduce((n, l) => n + l.qty, 0), 'piece')}. Confirm when it is with you.</p><Button className="w-full" onClick={() => go({ status: 'returned' })}>I have it back</Button></>}
        {order.reason && <p className="text-soft">Cancelled: {order.reason}</p>}
      </div>
    </Panel>
  )
}
