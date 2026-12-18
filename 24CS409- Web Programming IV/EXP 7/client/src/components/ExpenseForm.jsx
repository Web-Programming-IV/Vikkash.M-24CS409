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
  const [submitError, setSubmitError] = useState('')
  const [hasSubmitted, setHasSubmitted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const submittingRef = useRef(false)
  const isEditing = Boolean(editingExpenseId)

  function change(field, value) {
    const next = { ...formValues, [field]: value }
    onChange(field, value)
    setSubmitError('')
    if (hasSubmitted) setErrors(validateExpense(next, categories, members))
  }

  function changeShare(memberId, value) {
    const shares = { ...formValues.shares, [memberId]: value }
    const next = { ...formValues, shares }
    onChange('shares', shares)
    setSubmitError('')
    if (hasSubmitted) setErrors(validateExpense(next, categories, members))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setHasSubmitted(true)
    const nextErrors = validateExpense(formValues, categories, members)
    setErrors(nextErrors)
    setSubmitError('')
    if (Object.keys(nextErrors).length || submittingRef.current) return

    submittingRef.current = true
    setIsSubmitting(true)
    try {
      await onSave({
        ...formValues,
        title: formValues.title.trim(),
        amount: Number(formValues.amount),
        shares: formValues.splitType === 'unequal'
          ? members.map((member) => ({
            memberId: member.id,
            amount: Number(formValues.shares[member.id]),
          }))
          : [],
      })
      setErrors({})
      setHasSubmitted(false)
    } catch (error) {
      setSubmitError(error.message)
    } finally {
      submittingRef.current = false
      setIsSubmitting(false)
    }
  }

  function fieldError(field) {
    const id = `expense-${field}-error`
    return errors[field] ? <span className="field-error" id={id} role="alert">{errors[field]}</span> : null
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
            maxLength={120}
            value={formValues.title}
            onChange={(event) => change('title', event.target.value)}
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? 'expense-title-error' : undefined}
          />
          {fieldError('title')}
        </label>

        <div className="form-field-row">
          <label className="field">
            <span>Category</span>
            <select
              name="category"
              value={formValues.category}
              onChange={(event) => change('category', event.target.value)}
              aria-invalid={Boolean(errors.category)}
            >
              <option value="">Select category</option>
              {categories.map((category) => <option key={category}>{category}</option>)}
            </select>
            {fieldError('category')}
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
              onChange={(event) => change('amount', event.target.value)}
              aria-invalid={Boolean(errors.amount)}
            />
            {fieldError('amount')}
          </label>
        </div>

        <div className="form-field-row">
          <label className="field">
            <span>Paid by</span>
            <select
              name="paidBy"
              value={formValues.paidBy}
              onChange={(event) => change('paidBy', event.target.value)}
              aria-invalid={Boolean(errors.paidBy)}
            >
              <option value="">Select a roommate</option>
              {members.map((member) => <option key={member.id} value={member.id}>{member.name}</option>)}
            </select>
            {fieldError('paidBy')}
          </label>
          <label className="field">
            <span>Date</span>
            <input
              type="date"
              name="date"
              value={formValues.date}
              onChange={(event) => change('date', event.target.value)}
              required
            />
          </label>
        </div>

        <label className="field">
          <span>Split type</span>
          <select
            value={formValues.splitType}
            onChange={(event) => change('splitType', event.target.value)}
          >
            <option value="equal">Split equally</option>
            <option value="unequal">Set individual shares</option>
          </select>
        </label>

        {formValues.splitType === 'unequal' && (
          <div className="custom-shares">
            <strong>Each roommate&apos;s share</strong>
            <div className="custom-shares-list">
              {members.map((member) => (
                <label className="field" key={member.id}>
                  <span>{member.name} (₹)</span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={formValues.shares?.[member.id] ?? ''}
                    onChange={(event) => changeShare(member.id, event.target.value)}
                    aria-invalid={Boolean(errors.shares)}
                  />
                </label>
              ))}
            </div>
            {fieldError('shares')}
            <span className="split-note">All shares must add up to the expense total.</span>
          </div>
        )}

        <div className="split-note">
          <span aria-hidden="true">✳</span>
          {formValues.splitType === 'equal'
            ? `Split equally between ${members.length} roommates`
            : 'Member shares are checked against the total before saving'}
        </div>
        {submitError && <p className="form-error-banner" role="alert">{submitError}</p>}
        <div className="expense-form-actions">
          <button className="primary-button" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Saving…' : isEditing ? 'Save changes' : 'Add expense'}
            {!isSubmitting && <span aria-hidden="true">→</span>}
          </button>
          {isEditing && <button className="cancel-button" type="button" onClick={onCancel}>Cancel</button>}
        </div>
      </form>
    </section>
  )
}

export default ExpenseForm
