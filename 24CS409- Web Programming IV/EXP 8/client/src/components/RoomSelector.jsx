export default function RoomSelector({ rooms, selectedRoomId, onChange }) {
  return (
    <label className="room-select-label">
      <span>Current room</span>
      <select value={selectedRoomId} onChange={(event) => onChange(event.target.value)} aria-label="Select a room">
        {rooms.map((room) => <option key={room._id} value={room._id}>{room.roomName}</option>)}
      </select>
    </label>
  )
}

