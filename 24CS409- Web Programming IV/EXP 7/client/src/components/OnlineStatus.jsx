function OnlineStatus({ online }) {
  return (
    <span className={`online-status ${online ? 'is-online' : 'is-offline'}`} aria-label={online ? 'Online' : 'Offline'}>
      <i aria-hidden="true" />
      {online ? 'Online' : 'Offline'}
    </span>
  )
}

export default OnlineStatus
