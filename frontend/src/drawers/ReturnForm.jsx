import { useState } from 'react'
import Frame, { Actions } from './Frame.jsx'
import { Field } from '../components/ui.jsx'
import { useStore } from '../lib/store.js'
import { inr } from '../lib/format.js'
import { closeDrawer } from '../lib/drawer.js'
import { recordReturn } from '../lib/orders.js'

export default function ReturnForm({ id }) {
  const o = useStore().state.orders.find(x => x.id === id)
  const [refund, setRefund] = useState(true), [note, setNote] = useState(''), [restocked, setRestocked] = useState(false)
  return (
    <Frame title="Return / refund" sub={`Order #${id} · ${inr(o.total)} paid by ${o.pay}`} footer={<Actions label="Confirm" />}
      onSubmit={() => recordReturn(id, { refund, note: note.trim(), restocked }) && closeDrawer()}>
      <Field label="What are you doing?">
        <select value={refund ? 'r' : 's'} onChange={e => setRefund(e.target.value === 'r')}><option value="r">Refund the money</option><option value="s">Send a replacement</option></select>
      </Field>
      <Field label="Reason"><textarea rows={3} value={note} onChange={e => setNote(e.target.value)} placeholder="e.g. damaged pack, photo received" /></Field>
      <label className="row b"><input type="checkbox" checked={restocked} onChange={e => setRestocked(e.target.checked)} /> The packs came back and can be sold again</label>
    </Frame>
  )
}
