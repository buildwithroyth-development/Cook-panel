export default function LoadError({ message, onRetry }) {
  return (
    <div className="notice" role="alert">
      {message}
      <button type="button" className="btn sm" onClick={onRetry}>Try again</button>
    </div>
  )
}
