export default function Sidebar({ user, memberCount }) {
  return (
    <aside className="sidebar">
      <a className="brand" href="#overview" aria-label="SmartRoom home">
        <span className="brand-mark">S</span><span>smartroom</span>
      </a>
      <p className="sidebar-label">WORKSPACE</p>
      <nav className="side-nav" aria-label="Dashboard">
        <a className="active" href="#overview"><span>⌂</span> Overview</a>
        <a href="#members"><span>♧</span> Roommates <small>{memberCount}</small></a>
        <a href="#expenses"><span>▤</span> Expenses</a>
      </nav>
      <div className="sidebar-footer">
        <div className="connection-card">
          <span className="connection-dot" />
          <span><strong>MongoDB connected</strong><small>Live room records</small></span>
        </div>
        <div className="user-chip">
          <span className="avatar">{initials(user?.name)}</span>
          <span className="user-name"><strong>{user?.name}</strong><small>{user?.email}</small></span>
        </div>
      </div>
    </aside>
  )
}

export function initials(name = '') {
  return name.split(/\s+/).slice(0, 2).map((part) => part.charAt(0)).join('').toUpperCase() || '?'
}

