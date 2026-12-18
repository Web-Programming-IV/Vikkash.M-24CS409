import { useRef, useState } from 'react'
import { validateRoom } from '../utils/validation.js'

function createRoommate() {
  return { id: crypto.randomUUID(), name: '', email: '' }
}

function CreateRoomModal({ onClose, onCreate }) {
  const [roomName, setRoomName] = useState('')
  const [roommates, setRoommates] = useState([createRoommate()])
  const [errors, setErrors] = useState({})
  const [hasSubmitted, setHasSubmitted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const submittingRef = useRef(false)

  function updateRoomName(value) {
    setRoomName(value)
    if (hasSubmitted) {
      setErrors(validateRoom({ roomName: value, roommates }))
    }
  }

  function updateRoommate(id, field, value) {
    const nextRoommates = roommates.map((roommate) =>
      roommate.id === id ? { ...roommate, [field]: value } : roommate,
    )
    setRoommates(nextRoommates)
    if (hasSubmitted) {
      setErrors(validateRoom({ roomName, roommates: nextRoommates }))
    }
  }

  function removeRoommate(id) {
    const nextRoommates = roommates.filter((roommate) => roommate.id !== id)
    setRoommates(nextRoommates)
    if (hasSubmitted) {
      setErrors(validateRoom({ roomName, roommates: nextRoommates }))
    }
  }

  function addRoommate() {
    const nextRoommates = [...roommates, createRoommate()]
    setRoommates(nextRoommates)
    if (hasSubmitted) {
      setErrors(validateRoom({ roomName, roommates: nextRoommates }))
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    setHasSubmitted(true)
    const nextErrors = validateRoom({ roomName, roommates })
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length || submittingRef.current) {
      return
    }

    submittingRef.current = true
    setIsSubmitting(true)
    try {
      onCreate({
        roomName: roomName.trim(),
        roommates: roommates.map(({ name, email }) => ({
          name: name.trim(),
          email: email.trim(),
        })),
      })
    } finally {
      submittingRef.current = false
      setIsSubmitting(false)
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <section
        className="room-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-room-title"
      >
        <div className="modal-heading">
          <div>
            <span className="auth-step">YOUR NEXT SHARED SPACE</span>
            <h2 id="create-room-title">Create a room</h2>
            <p>
              Add the room name and each roommate&apos;s contact details. Creating a room
              replaces the sample household and its in-memory expenses.
            </p>
          </div>
          <button className="modal-close" type="button" onClick={onClose} aria-label="Close dialog">
            ×
          </button>
        </div>

        <form className="room-form" onSubmit={handleSubmit} noValidate>
          <label className="field">
            <span>Room name</span>
            <input
              type="text"
              name="roomName"
              placeholder="e.g. Maple House"
              value={roomName}
              onChange={(event) => updateRoomName(event.target.value)}
              aria-invalid={Boolean(errors.roomName)}
              aria-describedby={errors.roomName ? 'room-name-error' : undefined}
            />
            {errors.roomName && <span className="field-error" id="room-name-error" role="alert">{errors.roomName}</span>}
          </label>

          <div className="roommates-editor">
            <div className="roommates-editor-heading">
              <div>
                <strong>Roommates</strong>
                <span>Name and email are required for everyone.</span>
              </div>
              <button
                className="add-roommate-button"
                type="button"
                onClick={addRoommate}
              >
                ＋ Add person
              </button>
            </div>
            {errors.roommatesGeneral && <span className="field-error" role="alert">{errors.roommatesGeneral}</span>}

            {roommates.map((roommate, index) => (
              <div className="roommate-input-row" key={roommate.id}>
                <label className="field">
                  <span>Roommate {index + 1} name</span>
                  <input
                    type="text"
                    placeholder="e.g. Arun Shah"
                    value={roommate.name}
                    onChange={(event) => updateRoommate(roommate.id, 'name', event.target.value)}
                    aria-invalid={Boolean(errors.roommates?.[index]?.name)}
                    aria-describedby={errors.roommates?.[index]?.name ? `roommate-${index}-name-error` : undefined}
                  />
                  {errors.roommates?.[index]?.name && (
                    <span className="field-error" id={`roommate-${index}-name-error`} role="alert">
                      {errors.roommates[index].name}
                    </span>
                  )}
                </label>
                <label className="field">
                  <span>Email address</span>
                  <input
                    type="email"
                    placeholder="roommate@example.com"
                    value={roommate.email}
                    onChange={(event) => updateRoommate(roommate.id, 'email', event.target.value)}
                    aria-invalid={Boolean(errors.roommates?.[index]?.email)}
                    aria-describedby={errors.roommates?.[index]?.email ? `roommate-${index}-email-error` : undefined}
                  />
                  {errors.roommates?.[index]?.email && (
                    <span className="field-error" id={`roommate-${index}-email-error`} role="alert">
                      {errors.roommates[index].email}
                    </span>
                  )}
                </label>
                {roommates.length > 1 && (
                  <button
                    className="remove-roommate-button"
                    type="button"
                    onClick={() => removeRoommate(roommate.id)}
                    aria-label={`Remove roommate ${index + 1}`}
                  >
                    ×
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="modal-actions">
            <button className="cancel-button" type="button" onClick={onClose}>Cancel</button>
            <button className="primary-button" type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Creating…' : 'Create room'}
              {!isSubmitting && <span aria-hidden="true">→</span>}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}

export default CreateRoomModal
