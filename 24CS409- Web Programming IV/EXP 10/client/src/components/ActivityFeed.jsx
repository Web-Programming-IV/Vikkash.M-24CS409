function ActivityFeed({ activities }) {
  return (
    <section className="panel activity-panel" aria-labelledby="activity-title">
      <div className="activity-heading">
        <div>
          <h3 id="activity-title">Room activity</h3>
          <p>Latest updates from your roommates.</p>
        </div>
        <span className="activity-live"><i /> Live</span>
      </div>
      {activities.length === 0 ? (
        <div className="activity-empty">
          <span aria-hidden="true">◷</span>
          <strong>No activity yet</strong>
          <p>New expenses and payments will appear here.</p>
        </div>
      ) : (
        <ol className="activity-list">
          {activities.map((activity) => (
            <li className="activity-item" key={activity.id}>
              <span className={`activity-icon activity-${activity.type.split('.')[0]}`} aria-hidden="true">
                {activityIcon(activity.type)}
              </span>
              <div className="activity-copy">
                <p>{activity.message}</p>
                <time dateTime={activity.createdAt}>{formatRelativeTime(activity.createdAt)}</time>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}

function activityIcon(type) {
  if (type === 'payment.completed') return '✓'
  if (type === 'member.joined') return '♧'
  if (type === 'expense.deleted') return '−'
  if (type === 'expense.updated') return '✎'
  return '＋'
}

function formatRelativeTime(value) {
  const timestamp = new Date(value).getTime()
  if (!Number.isFinite(timestamp)) return ''
  const seconds = Math.max(0, Math.floor((Date.now() - timestamp) / 1000))
  if (seconds < 60) return 'Just now'
  if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} hr ago`
  return new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}

export default ActivityFeed
