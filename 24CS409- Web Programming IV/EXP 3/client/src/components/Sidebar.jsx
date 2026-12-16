function Sidebar({ onLogout }) {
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
          <span className="side-link-count">4</span>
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
      <button className="room-switcher" type="button" aria-label="Selected room: Maple House">
        <span className="room-switcher-icon" aria-hidden="true">⌂</span>
        <span><strong>Maple House</strong><small>4 roommates</small></span>
        <span className="room-chevron" aria-hidden="true">⌄</span>
      </button>

      <div className="sidebar-bottom">
        <div className="sidebar-help">
          <span className="help-mark" aria-hidden="true">?</span>
          <span><strong>Need a hand?</strong><small>Visit the help center</small></span>
          <span aria-hidden="true">↗</span>
        </div>
        <div className="profile-row">
          <span className="avatar avatar-violet">MP</span>
          <span className="profile-copy"><strong>Maya Patel</strong><small>Room organizer</small></span>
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

export default Sidebar
