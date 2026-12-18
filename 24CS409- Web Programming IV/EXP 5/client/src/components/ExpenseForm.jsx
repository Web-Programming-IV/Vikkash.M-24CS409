import { useRef, useState } from 'react'
import { validateExpense } from '../utils/validation.js'

function ExpenseForm({
  categories,
  editingExpenseId,
  formValues,
  members,
  onCancel,
  onChange,
  onSave,
}) {
  const [errors, setErrors] = useState({})
  const [hasSubmitted, setHasSubmitted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const submittingRef = useRef(false)
  const isEditing = Boolean(editingExpenseId)

  function handleChange(field, value) {
    const nextValues = { ...formValues, [field]: value }
    onChange(field, value)
    if (hasSubmitted) {
      setErrors(validateExpense(nextValues, categories, members))
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    setHasSubmitted(true)
    const nextErrors = validateExpense(formValues, categories, members)
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length || submittingRef.current) {
      return
    }

    function handleCancel() {
      setErrors({})
      setHasSubmitted(false)
      onCancel()
    }

    submittingRef.current = true
    setIsSubmitting(true)
    try {
      onSave({
        ...formValues,
        title: formValues.title.trim(),
      })
      setErrors({})
      setHasSubmitted(false)
    } finally {
      submittingRef.current = false
      setIsSubmitting(false)
    }
  }

  function errorFor(field) {
    const errorId = `expense-${field}-error`
    return errors[field] ? (
      <span className="field-error" id={errorId} role="alert">{errors[field]}</span>
    ) : null
  }

  return (
    <section className="panel expense-form-panel" id="expense-form">
      <div className="form-panel-heading">
        <span className="form-heading-icon" aria-hidden="true">＋</span>
        <span>
          <h3>{isEditing ? 'Edit expense' : 'Add an expense'}</h3>
          <p>{isEditing ? 'Update the details below.' : 'Keep your shared costs up to date.'}</p>
        </span>
      </div>

      <form className="expense-form" onSubmit={handleSubmit} noValidate>
        <label className="field">
          <span>What was it for?</span>
          <input
            type="text"
            name="title"
            placeholder="e.g. Weekly groceries"
            maxLength={70}
            value={formValues.title}
            onChange={(event) => handleChange('title', event.target.value)}
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? 'expense-title-error' : undefined}
          />
          {errorFor('title')}
        </label>

        <div className="form-field-row">
          <label className="field">
            <span>Category</span>
            <select
              name="category"
              value={formValues.category}
              onChange={(event) => handleChange('category', event.target.value)}
              aria-invalid={Boolean(errors.category)}
              aria-describedby={errors.category ? 'expense-category-error' : undefined}
            >
              <option value="">Select category</option>
              {categories.map((category) => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
            {errorFor('category')}
          </label>
          <label className="field">
            <span>Amount (₹)</span>
            <input
              type="number"
              name="amount"
              min="0.01"
              step="0.01"
              placeholder="0.00"
              value={formValues.amount}
              onChange={(event) => handleChange('amount', event.target.value)}
              aria-invalid={Boolean(errors.amount)}
              aria-describedby={errors.amount ? 'expense-amount-error' : undefined}
            />
            {errorFor('amount')}
          </label>
        </div>

        <div className="form-field-row">
          <label className="field">
            <span>Paid by</span>
            <select
              name="paidBy"
              value={formValues.paidBy}
              onChange={(event) => handleChange('paidBy', event.target.value)}
              aria-invalid={Boolean(errors.paidBy)}
              aria-describedby={errors.paidBy ? 'expense-paidBy-error' : undefined}
            >
              <option value="">Select a roommate</option>
              {members.map((member) => (
                <option key={member.id} value={member.id}>{member.name}</option>
              ))}
            </select>
            {errorFor('paidBy')}
          </label>
          <label className="field">
            <span>Date</span>
            <input
              type="date"
              name="date"
              value={formValues.date}
              onChange={(event) => handleChange('date', event.target.value)}
              required
            />
          </label>
        </div>

        <div className="split-note">
          <span aria-hidden="true">✳</span>
          Split equally between {members.length} roommates
        </div>
        <div className="expense-form-actions">
          <button className="primary-button" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Saving…' : isEditing ? 'Save changes' : 'Add expense'}
            {!isSubmitting && <span aria-hidden="true">→</span>}
          </button>
          {isEditing && (
            <button className="cancel-button" type="button" onClick={handleCancel}>
              Cancel
            </button>
          )}
        </div>
      </form>
    </section>
  )
}

export default ExpenseForm
