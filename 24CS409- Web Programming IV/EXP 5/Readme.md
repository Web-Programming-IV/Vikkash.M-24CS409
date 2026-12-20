# EXP 5: Form Validation and Error Handling in React

## Project information

- **Project:** SmartRoom – Roommate Expense Splitter
- **Experiment:** 5
- **Technologies:** React, React DOM, JavaScript, Vite, HTML, CSS, and Node.js built-in test runner
- **Application scope:** Frontend demo with client-side validation and in-memory sample records; no backend is included.

## Aim

To validate user-entered authentication, room, and expense form values in React and present field-specific feedback before changing the interface state.

## Introduction

Forms accept information that may be missing, malformed, or inconsistent. Client-side validation can help users correct those values before continuing, while clear error messages make form behavior easier to understand. This SmartRoom experiment validates the demo login/sign-up, room creation, and expense forms. It also has automated tests for the validation helpers and equal-split balance calculation. It does not send form data to a backend.

## Technologies used

- **React and React DOM:** Components, hooks, and state updates.
- **JavaScript ES modules:** Form validation and expense calculations.
- **Vite:** Development and production build tooling.
- **Node.js `node:test` and `node:assert`:** Tests for the frontend utility functions.
- **HTML and CSS:** Accessible forms, inline feedback, and page layout.

## Project folder structure

```text
EXP 5/
├── Readme.md
├── Form Validation , Error Handling in React.docx
└── client/
    ├── .gitignore
    ├── index.html
    ├── package.json
    ├── package-lock.json
    ├── public/
    │   └── favicon.svg
    └── src/
        ├── App.jsx
        ├── App.css
        ├── index.css
        ├── main.jsx
        ├── components/
        │   ├── AuthScreen.jsx
        │   ├── CreateRoomModal.jsx
        │   ├── ExpenseForm.jsx
        │   ├── ExpenseTable.jsx
        │   ├── RoomMembers.jsx
        │   └── Sidebar.jsx
        └── utils/
            ├── expenseSplit.js
            ├── validation.js
            └── validation.test.js
```

## Implementation details

- `client/src/utils/validation.js` exports validators for login, sign-up, expense entry, and room creation. It checks required values, email syntax, password length and confirmation, positive expense amount, allowed category, selected room member, room name, and roommate contact fields.
- `client/src/components/AuthScreen.jsx` validates login/sign-up input, tracks field errors, and updates those errors after the form has been submitted. The authentication itself is a demo interaction, not a server request.
- `client/src/components/ExpenseForm.jsx` and `CreateRoomModal.jsx` validate expense and room inputs and render inline field messages.
- `client/src/App.jsx` holds sample members, expenses, room state, and success notifications in React state. Adding, editing, removing expenses, and creating a room update that in-memory state. Data resets on a page refresh.
- `client/src/utils/expenseSplit.js` calculates balances by distributing all expense cents equally among current members and comparing each member's paid amount with their share.
- `client/src/utils/validation.test.js` uses Node's built-in test modules to check valid and invalid form values and a balance calculation.

This is client-side validation and demo error feedback. No Express API, database persistence, server-side validation, or real account authentication is included in this experiment.

## Installation and setup

No database or environment file is required. Install the frontend dependencies:

```powershell
Set-Location "24CS409- Web Programming IV\EXP 5\client"
npm install
```

## Execution instructions

Start the Vite development server:

```powershell
npm run dev
```

Open the local URL printed by Vite. Run the existing utility tests with:

```powershell
npm test
```

Other scripts configured in `client/package.json`:

```powershell
npm run build
npm run preview
```

There is no lint script in this package.

## Expected output

The browser displays the SmartRoom demo authentication page and, after a valid demo submission, the expense dashboard. Invalid fields show inline messages such as a required-value message, an invalid email message, a non-positive amount message, or a roommate contact error. Valid expense and room forms update the current in-memory dashboard. The test command reports the results of the existing validation and expense-splitting tests.

## Result

Client-side validators and field-level error messages were integrated into the SmartRoom demo forms, with automated tests for the validation and balance utilities.

## Conclusion

This experiment demonstrates how to validate form values in React, update feedback as users correct input, and verify pure utility behavior with automated tests. Its validation improves the demo interface but does not replace server-side validation in a production application.