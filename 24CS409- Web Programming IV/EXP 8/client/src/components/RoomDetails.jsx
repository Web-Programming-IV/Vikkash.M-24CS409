function formatCreatedAt(value) {
  if (!value) return 'Date unavailable'
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? 'Date unavailable'
    : date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

export default function RoomDetails({ room }) {
  if (!room) return null
  return (
    <section className="room-card panel" aria-label="Selected room information">
      <div className="room-card-icon">⌂</div>
      <div className="room-card-main">
        <span className="eyebrow">SELECTED ROOM</span>
        <h2>{room.roomName}</h2>
        <span className="room-id">Room ID: <code>{room._id}</code></span>
      </div>
      <div className="room-metadata">
        <span><strong>{room.members?.length ?? 0}</strong> members</span>
        <span>Created {formatCreatedAt(room.createdAt)}</span>
      </div>
    </section>
  )
}

