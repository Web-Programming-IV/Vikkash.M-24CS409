# EXPERIMENT 05

## Title
Form Validation and Error Handling in React

## Aim
To validate values entered in React forms and provide field-specific error messages before updating the demonstration interface.

## Algorithm
1. Collect input values from the authentication, room-creation, and expense forms.
2. Pass the values to the corresponding validation function.
3. Check required fields, email format, password length and confirmation, positive expense amount, allowed category, selected member, and room-member details as applicable.
4. If validation errors exist, display them beside the corresponding fields and do not submit the form action.
5. If the values are valid, update the application state for the requested demonstration action.
6. Run the existing utility tests for validation rules and expense-balance calculations.

## Software Required
Node.js, npm, React, React DOM, Vite, JavaScript, HTML, CSS, and Node.js built-in `node:test` and `node:assert` modules.

## Program
Validation functions are defined in `client/src/utils/validation.js` and used by the form components in `client/src/components/`. The parent component `client/src/App.jsx` stores demo users, rooms, and expenses in React state. Utility tests are in `client/src/utils/validation.test.js`.

The expense validator checks for a title and a positive numeric amount:

```js
if (!values.title.trim()) {
  errors.title = 'Expense title is required.'
}

if (!String(values.amount).trim()) {
  errors.amount = 'Amount is required.'
} else if (!Number.isFinite(Number(values.amount)) || Number(values.amount) <= 0) {
  errors.amount = 'Enter an amount greater than ₹0.'
}
```

The form components use the returned error object to render inline feedback. The form actions are client-side demonstrations and do not send data to a backend.

## Output
Invalid values produce field-level messages in the browser. Valid demo form submissions update the in-memory interface. The package also provides utility tests for validation and balance calculations; this README does not claim a test execution result or include an execution screenshot.

## Result
Client-side form validation and error feedback were implemented for the demonstration authentication, room, and expense forms, with automated tests for utility functions.

## Date of Submission
20/12/2026
