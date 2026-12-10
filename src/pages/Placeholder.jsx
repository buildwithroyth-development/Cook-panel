import PageHeader from '../components/PageHeader.jsx'

export default function Placeholder({ label, hint }) {
  return (
    <>
      <PageHeader title={label} hint={hint} />
      <section className="card empty">This screen is not built yet.</section>
    </>
  )
}
