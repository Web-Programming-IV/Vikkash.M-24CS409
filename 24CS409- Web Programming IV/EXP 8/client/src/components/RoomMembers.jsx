import { initials } from './Sidebar.jsx'

export default function RoomMembers({ members, balances }) {
  const balanceByMember = new Map(balances.map((item) => [item.memberId, item.balance]))
  if (!members.length) return <p className="empty-inline">Room members will appear here.</p>

  return (
    <div className="members-list">
      {members.map((member) => {
        const balance = balanceByMember.get(member._id) ?? 0
        return (
          <article className="member-row" key={member._id}>
            <span className="avatar member-avatar">{initials(member.name)}</span>
            <span className="member-main"><strong>{member.name}</strong><small>{member.email}</small></span>
            <span className="member-role">{member.role ?? 'Member'}</span>
            <span className={`member-balance ${balance >= 0 ? 'positive' : 'negative'}`}>
              {balance >= 0 ? '+' : '−'}{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(Math.abs(balance))}
            </span>
          </article>
        )
      })}
    </div>
  )
}

