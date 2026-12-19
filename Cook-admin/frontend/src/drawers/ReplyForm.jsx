import { useState } from 'react'
import Frame, { Actions } from './Frame.jsx'
import { Field } from '../components/ui.jsx'
import { useStore, update } from '../lib/store.js'
import { closeDrawer } from '../lib/drawer.js'
import { toast } from '../lib/toast.js'

export default function ReplyForm({ i }) {
  const r = useStore().state.reviews[i], [reply, setReply] = useState(r.reply)
  const save = () => { update(s => { s.reviews[i].reply = reply.trim() }); closeDrawer(); toast('Reply posted') }
  return (
    <Frame title={'Reply to ' + r.n} sub={r.p} onSubmit={save} footer={<Actions label="Post reply" />}>
      <p>{r.t}</p>
      <Field label="Your reply"><textarea rows={4} value={reply} onChange={e => setReply(e.target.value)} /></Field>
    </Frame>
  )
}
