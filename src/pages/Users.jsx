import { useEffect, useRef, useState } from 'react'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import Drawer from '../components/Drawer.jsx'
import LoadError from '../components/LoadError.jsx'
import PageHeader from '../components/PageHeader.jsx'
import { api } from '../lib/api.js'
import { useSession } from '../lib/session.jsx'
import { fail, toast } from '../lib/toast.js'

function UserDrawer({ onAdded, onClose }) {
  const closer = useRef(null)
  const [f, setF] = useState({ name: '', email: '', password: '' })
  const [busy, setBusy] = useState(false)
  async function save() {
    if (!f.name.trim()) return fail('Enter a name')
    if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) return fail('Enter a valid email')
    if (f.password.length < 8) return fail('The password needs at least 8 characters')
    setBusy(true)
    try {
      const made = await api('/users', { method: 'POST', body: { ...f, name: f.name.trim(), email: f.email.trim() } })
      onAdded(made)
      toast('User created')
      closer.current()
    } catch (e) {
      fail(e.message)
      setBusy(false)
    }
  }
  return (
    <Drawer
      title="Create user"
      subtitle="They sign in to this panel with this email and password."
      onSubmit={save}
      onClose={onClose}
      footer={(close, formId) => {
        closer.current = close
        return (
          <>
            <span className="sp" />
            <button type="button" className="btn" onClick={close}>Cancel</button>
            <button type="submit" form={formId} className="btn primary" disabled={busy}>{busy ? 'Creating…' : 'Create user'}</button>
          </>
        )
      }}
    >
      <label className="field"><span>Name</span><input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
      <label className="field"><span>Email</span><input type="email" autoComplete="off" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
      <label className="field"><span>Password</span><input type="password" autoComplete="new-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /><small>At least 8 characters. They can change it with Forgot password.</small></label>
    </Drawer>
  )
}

export default function Users({ label, hint }) {
  const { user } = useSession()
  const [adding, setAdding] = useState(false)
  const [removing, setRemoving] = useState(null)
  const [users, setUsers] = useState(null) // null while loading
  const [loadError, setLoadError] = useState('')
  function load() {
    setLoadError('')
    api('/users').then(setUsers, (e) => setLoadError(e.message))
  }
  useEffect(load, [])
  async function approve(x) {
    try {
      const done = await api(`/users/${x.uid}/approve`, { method: 'POST' })
      setUsers((all) => all.map((u) => (u.uid === x.uid ? done : u)))
      toast('User approved')
    } catch (e) {
      fail(e.message)
    }
  }

  return (
    <>
      <PageHeader title={label} hint={hint} actions={<button type="button" className="btn primary" onClick={() => setAdding(true)}>Create user</button>} />
      <section className="card">
        {loadError ? <LoadError message={loadError} onRetry={load} /> : users === null ? <p className="pad muted">Loading…</p> : (
          <table className="staff">
            <tbody>
              {users.map((x) => (
                <tr key={x.uid}>
                  <td><div className="b">{x.name || x.email}</div>{x.name && <div className="small faint">{x.email}</div>}</td>
                  <td>{x.pending && <span className="pill">Waiting for approval</span>}</td>
                  <td className="r">
                    {x.pending && <button type="button" className="btn sm primary" onClick={() => approve(x)}>Approve</button>}{' '}
                    {x.email === user?.email ? <span className="small faint">You</span> : <button type="button" className="btn sm danger-text" onClick={() => setRemoving(x)}>Remove</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
      {adding && <UserDrawer onAdded={(x) => setUsers((all) => [...(all ?? []), x])} onClose={() => setAdding(false)} />}
      {removing && (
        <ConfirmDialog
          title="Remove this user?"
          message={`${removing.name || removing.email} will no longer be able to sign in.`}
          confirmLabel="Remove"
          onConfirm={async () => {
            try {
              await api(`/users/${removing.uid}`, { method: 'DELETE' })
              setUsers((all) => all.filter((x) => x.uid !== removing.uid))
              toast('User removed')
            } catch (e) {
              fail(e.message)
            }
            setRemoving(null)
          }}
          onCancel={() => setRemoving(null)}
        />
      )}
    </>
  )
}
