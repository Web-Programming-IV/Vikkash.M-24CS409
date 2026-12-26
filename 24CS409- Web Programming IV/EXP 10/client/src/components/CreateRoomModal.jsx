import { useRef, useState } from 'react'
import { validateRoom } from '../utils/validation.js'

function newRoommate() {
  return { id: crypto.randomUUID(), name: '', email: '' }
}

function CreateRoomModal({ mode = 'create', roomName: existingRoomName = '', onClose, onCreate }) {
  const isAddingMembers = mode === 'members'
  const [roomName, setRoomName] = useState(existingRoomName)
  const [roommates, setRoommates] = useState([newRoommate()])
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [hasSubmitted, setHasSubmitted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const submittingRef = useRef(false)

  function updateRoomName(value) {
    setRoomName(value)
    setSubmitError('')
    if (hasSubmitted) setErrors(validateRoom({ roomName: value, roommates }))
  }

  function updateRoommate(id, field, value) {
    const next = roommates.map((roommate) =>
      roommate.id === id ? { ...roommate, [field]: value } : roommate,
    )
    setRoommates(next)
    setSubmitError('')
    if (hasSubmitted) setErrors(validateRoom({ roomName, roommates: next }))
  }

  function updateRoommates(next) {
    setRoommates(next)
    if (hasSubmitted) setErrors(validateRoom({ roomName, roommates: next }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setHasSubmitted(true)
    const nextErrors = validateRoom({ roomName, roommates })
    setErrors(nextErrors)
    setSubmitError('')
    if (Object.keys(nextErrors).length || submittingRef.current) return

    submittingRef.current = true
    setIsSubmitting(true)
    try {
      await onCreate({
        roomName: roomName.trim(),
        members: roommates.map(({ name, email }) => ({
          name: name.trim(),
          email: email.trim(),
        })),
      })
    } catch (error) {
      setSubmitError(error.message)
    } finally {
      submittingRef.current = false
      setIsSubmitting(false)
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <section className="room-modal" role="dialog" aria-modal="true" aria-labelledby="create-room-title">
        <div className="modal-heading">
          <div>
            <span className="auth-step">{isAddingMembers ? 'GROW YOUR HOUSEHOLD' : 'YOUR NEXT SHARED SPACE'}</span>
            <h2 id="create-room-title">{isAddingMembers ? 'Add roommates' : 'Create a room'}</h2>
            <p>
              {isAddingMembers
                ? `Add existing SmartRoom members to ${existingRoomName}.`
                : 'Roommates must already have a SmartRoom account to join.'}
            </p>
          </div>
          <button className="modal-close" type="button" onClick={onClose} aria-label="Close dialog">×</button>
        </div>

        <form className="room-form" onSubmit={handleSubmit} noValidate>
          {!isAddingMembers && (
            <label className="field">
              <span>Room name</span>
              <input
                type="text"
                name="roomName"
                placeholder="e.g. Maple House"
                value={roomName}
                onChange={(event) => updateRoomName(event.target.value)}
                aria-invalid={Boolean(errors.roomName)}
              />
              {errors.roomName && <span className="field-error" role="alert">{errors.roomName}</span>}
            </label>
          )}

          <div className="roommates-editor">
            <div className="roommates-editor-heading">
              <div>
                <strong>Roommates</strong>
                <span>Use their account email. Name and email are required.</span>
              </div>
              <button
                className="add-roommate-button"
                type="button"
                onClick={() => updateRoommates([...roommates, newRoommate()])}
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
                  />
                  {errors.roommates?.[index]?.name && <span className="field-error" role="alert">{errors.roommates[index].name}</span>}
                </label>
                <label className="field">
                  <span>Email address</span>
                  <input
                    type="email"
                    placeholder="roommate@example.com"
                    value={roommate.email}
                    onChange={(event) => updateRoommate(roommate.id, 'email', event.target.value)}
                    aria-invalid={Boolean(errors.roommates?.[index]?.email)}
                  />
                  {errors.roommates?.[index]?.email && <span className="field-error" role="alert">{errors.roommates[index].email}</span>}
                </label>
                {roommates.length > 1 && (
                  <button
                    className="remove-roommate-button"
                    type="button"
                    onClick={() => updateRoommates(roommates.filter((item) => item.id !== roommate.id))}
                    aria-label={`Remove roommate ${index + 1}`}
                  >×</button>
                )}
              </div>
            ))}
          </div>

          {submitError && <p className="form-error-banner" role="alert">{submitError}</p>}
          <div className="modal-actions">
            <button className="cancel-button" type="button" onClick={onClose}>Cancel</button>
            <button className="primary-button" type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Saving…' : isAddingMembers ? 'Add roommates' : 'Create room'}
              {!isSubmitting && <span aria-hidden="true">→</span>}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}

export default CreateRoomModal
