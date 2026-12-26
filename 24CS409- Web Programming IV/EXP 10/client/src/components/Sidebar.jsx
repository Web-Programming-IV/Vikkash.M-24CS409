function Sidebar({
  memberCount,
  onAddMembers,
  onCreateRoom,
  onLogout,
  onSelectRoom,
  roomId,
  roomName,
  rooms,
  userName,
}) {
  return (
    <aside className="sidebar">
      <a className="sidebar-brand" href="#overview" aria-label="SmartRoom home">
        <span className="brand-symbol" aria-hidden="true">S</span>
        <span>smartroom</span>
      </a>

      <div className="sidebar-label">WORKSPACE</div>
      <nav className="side-nav" aria-label="Workspace navigation">
        <a className="side-link side-link-active" href="#overview"><span className="side-icon" aria-hidden="true">⌂</span> Overview</a>
        <a className="side-link" href="#room-members">
          <span className="side-icon" aria-hidden="true">♧</span> Roommates
          <span className="side-link-count">{memberCount}</span>
        </a>
        <a className="side-link" href="#expense-history"><span className="side-icon" aria-hidden="true">▤</span> Expenses</a>
        <a className="side-link" href="#analytics"><span className="side-icon" aria-hidden="true">▥</span> Analytics</a>
        <button className="mobile-logout" type="button" onClick={onLogout} aria-label="Sign out" title="Sign out">↪</button>
      </nav>

      <div className="sidebar-label rooms-label">YOUR SPACE</div>
      {rooms.length > 0 ? (
        <label className="room-switcher room-switcher-select">
          <span className="room-switcher-icon" aria-hidden="true">⌂</span>
          <span className="room-select-copy">
            <strong>Selected room</strong>
            <select value={roomId} onChange={(event) => onSelectRoom(event.target.value)} aria-label="Select a room">
              {rooms.map((room) => <option key={room.id} value={room.id}>{room.roomName}</option>)}
            </select>
          </span>
          <span className="room-chevron" aria-hidden="true">⌄</span>
        </label>
      ) : (
        <div className="room-switcher"><span className="room-switcher-icon" aria-hidden="true">⌂</span><span><strong>No rooms yet</strong><small>Create your first room</small></span></div>
      )}
      <button className="sidebar-create-room" type="button" onClick={onCreateRoom}>＋ Create a room</button>
      {roomId && <button className="sidebar-create-room" type="button" onClick={onAddMembers}>＋ Add roommates</button>}

      <div className="sidebar-bottom">
        <div className="sidebar-help">
          <span className="help-mark" aria-hidden="true">?</span>
          <span><strong>SmartRoom connected</strong><small>Your room data syncs securely.</small></span>
          <span aria-hidden="true">↗</span>
        </div>
        <div className="profile-row">
          <span className="avatar avatar-violet">{getInitials(userName)}</span>
          <span className="profile-copy"><strong>{userName}</strong><small>Account</small></span>
          <button className="logout-button" type="button" onClick={onLogout} aria-label="Sign out" title="Sign out">↪</button>
        </div>
      </div>
    </aside>
  )
}

function getInitials(name = '') {
  return name.split(/\s+/).slice(0, 2).map((part) => part.charAt(0)).join('').toUpperCase()
}

export default Sidebar
