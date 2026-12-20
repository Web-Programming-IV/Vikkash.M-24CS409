export default function ErrorMessage({ message, onRetry }) {
  return (
    <div className="error-state" role="alert">
      <span className="error-icon" aria-hidden="true">!</span>
      <div><strong>We couldn&apos;t load your room data</strong><p>{message}</p></div>
      <button className="button button-secondary" type="button" onClick={onRetry}>Retry</button>
    </div>
  )
}

