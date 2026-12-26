import OnlineStatus from './OnlineStatus.jsx'

function RoomMembers({ members, onlineUserIds = [] }) {
  if (members.length === 0) {
    return <div className="member-empty-state">Room members will appear here.</div>
  }

  return (
    <div className="member-grid" id="room-members">
      {members.map((member) => {
        const isOwed = member.balance >= 0
        return (
          <article className="member-card" key={member.id}>
            <span className={`avatar avatar-${member.color}`}>{getInitials(member.name)}</span>
            <span className="member-info">
              <strong>{member.name}</strong>
              <span className="member-presence">
                <small>{member.role}</small>
                <OnlineStatus online={onlineUserIds.includes(member.id)} />
              </span>
            </span>
            <span className="member-balance">
              <strong className={isOwed ? 'positive' : 'negative'}>
                {isOwed ? '+' : '−'}{formatCurrency(Math.abs(member.balance))}
              </strong>
              <small>{isOwed ? 'gets back' : 'owes'}</small>
            </span>
          </article>
        )
      })}
    </div>
  )
}

function getInitials(name) {
  return name.split(/\s+/).slice(0, 2).map((part) => part.charAt(0)).join('').toUpperCase()
}

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(amount)
}

export default RoomMembers
