export default function PageHeader({ title, hint, actions }) {
  return (
    <div className="head">
      <div>
        <h1>{title}</h1>
        {hint && <p>{hint}</p>}
      </div>
      {actions}
    </div>
  )
}
