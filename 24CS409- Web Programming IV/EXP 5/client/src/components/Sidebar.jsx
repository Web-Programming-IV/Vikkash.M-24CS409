function Sidebar({ memberCount, onCreateRoom, onLogout, roomName, userName }) {
  return (
    <aside className="sidebar">
      <a className="sidebar-brand" href="#overview" aria-label="SmartRoom home">
        <span className="brand-symbol" aria-hidden="true">S</span>
        <span>smartroom</span>
      </a>

      <div className="sidebar-label">WORKSPACE</div>
      <nav className="side-nav" aria-label="Workspace navigation">
        <a className="side-link side-link-active" href="#overview">
          <span className="side-icon" aria-hidden="true">⌂</span> Overview
        </a>
        <a className="side-link" href="#room-members">
          <span className="side-icon" aria-hidden="true">♧</span> Roommates
          <span className="side-link-count">{memberCount}</span>
        </a>
        <a className="side-link" href="#expense-history">
          <span className="side-icon" aria-hidden="true">▤</span> Expenses
        </a>
        <button
          className="mobile-logout"
          type="button"
          onClick={onLogout}
          aria-label="Sign out"
          title="Sign out"
        >
          ↪
        </button>
      </nav>

      <div className="sidebar-label rooms-label">YOUR SPACE</div>
      <div className="room-switcher" aria-label={`Selected room: ${roomName}`}>
        <span className="room-switcher-icon" aria-hidden="true">⌂</span>
        <span><strong>{roomName}</strong><small>{memberCount} roommates</small></span>
      </div>
      <button className="sidebar-create-room" type="button" onClick={onCreateRoom}>
        ＋ Set up a room
      </button>

      <div className="sidebar-bottom">
        <div className="sidebar-help">
          <span className="help-mark" aria-hidden="true">?</span>
          <span><strong>Need a hand?</strong><small>Your room data stays on this device.</small></span>
          <span aria-hidden="true">↗</span>
        </div>
        <div className="profile-row">
          <span className="avatar avatar-violet">{getInitials(userName)}</span>
          <span className="profile-copy"><strong>{userName}</strong><small>Room organizer</small></span>
          <button
            className="logout-button"
            type="button"
            onClick={onLogout}
            aria-label="Sign out"
            title="Sign out"
          >
            ↪
          </button>
        </div>
      </div>
    </aside>
  )
}

function getInitials(name) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join('')
    .toUpperCase()
}

export default Sidebar
