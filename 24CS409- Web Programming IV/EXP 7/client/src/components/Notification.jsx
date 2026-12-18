function Notification({ notification, onDismiss }) {
  if (!notification) return null

  return (
    <div className={`toast toast-${notification.type ?? 'success'}`} role="status" aria-live="polite">
      <span aria-hidden="true">{notification.type === 'error' ? '!' : '✓'}</span>
      <p>{notification.message}</p>
      <button type="button" aria-label="Dismiss notification" onClick={onDismiss}>×</button>
    </div>
  )
}

export default Notification
