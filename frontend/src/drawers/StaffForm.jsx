import { useState } from 'react'
import Frame, { Actions } from './Frame.jsx'
import { Field } from '../components/ui.jsx'
import { ROLES } from '../data/seed.js'
import { getState, update } from '../lib/store.js'
import { validEmail } from '../lib/format.js'
import { closeDrawer } from '../lib/drawer.js'
import { toast, fail } from '../lib/toast.js'

export default function StaffForm() {
  const [n, setN] = useState(''), [e, setE] = useState(''), [r, setR] = useState('Orders only')
  const save = () => {
    const email = e.trim().toLowerCase()
    if (!n.trim() || !validEmail(email)) return fail('Enter a name and a valid email')
    if (getState().staff.some(x => x.e === email)) return fail('That email is already added')
    update(s => { s.staff.push({ n: n.trim(), e: email, r }) })
    closeDrawer()
    toast('Staff added')
  }
  return (
    <Frame title="Add staff" sub="They get an email to set a password." onSubmit={save} footer={<Actions label="Add staff" />}>
      <div className="form">
        <Field label="Name" className="full"><input value={n} onChange={x => setN(x.target.value)} /></Field>
        <Field label="Email" className="full"><input type="email" value={e} onChange={x => setE(x.target.value)} /></Field>
        <Field label="Role" className="full"><select value={r} onChange={x => setR(x.target.value)}>{ROLES.map(o => <option key={o}>{o}</option>)}</select></Field>
      </div>
    </Frame>
  )
}
