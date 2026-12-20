# EXP 3: Building the Frontend with React

## Project information

- **Project:** SmartRoom – Roommate Expense Splitter
- **Experiment:** 3
- **Technologies:** React, JavaScript, Vite, HTML, and CSS
- **Application scope:** Frontend demonstration using in-memory sample data; no backend is included.

## Aim

To build a React user interface for the SmartRoom expense-splitting concept using reusable components, React state, and event handlers.

## Introduction

React allows an interface to be divided into reusable components and updated when application state changes. This experiment presents a SmartRoom dashboard with a sample authentication screen, a room view, roommate balances, and an expense form and table. The displayed users and expenses are defined in the frontend source and kept in React state. The page does not authenticate against a server or persist records to MongoDB.

## Technologies used

- **React and React DOM:** Functional components and UI rendering.
- **Vite:** Development server and production bundler.
- **JavaScript:** Component state, event handling, and expense calculations.
- **HTML and CSS:** Page entry point, responsive layout, and visual design.
- **Oxlint:** Lint command configured by the client package.

Axios, Express, Mongoose, and a backend are not part of this experiment's package.

## Project folder structure

```text
EXP 3/
├── Readme.md
├── Building the Frontend with React.docx
└── client/
    ├── .gitignore
    ├── .oxlintrc.json
    ├── README.md                 # Existing client README; not replaced by this document
    ├── index.html
    ├── package.json
    ├── package-lock.json
    ├── vite.config.js
    ├── public/
    │   ├── favicon.svg
    │   └── icons.svg
    └── src/
        ├── App.jsx
        ├── App.css
        ├── index.css
        ├── main.jsx
        ├── assets/
        │   ├── hero.png
        │   ├── react.svg
        │   └── vite.svg
        └── components/
            ├── AuthScreen.jsx
            ├── ExpenseForm.jsx
            ├── ExpenseTable.jsx
            ├── RoomMembers.jsx
            └── Sidebar.jsx
```

## Implementation details

- `client/src/App.jsx` holds sample room members and initial expense records in module constants, then manages authentication state, expense editing, additions, deletion, and summary calculations with React state.
- The authentication screen is a UI demonstration. Its valid form submission opens the sample room; credentials are not sent to an authentication server.
- `client/src/components/ExpenseForm.jsx` collects expense title, category, amount, payer, and date. The sample dashboard divides expenses equally among the listed members.
- `client/src/components/ExpenseTable.jsx` displays expenses and provides edit and delete actions. Its category selector filters the in-memory list.
- `client/src/components/RoomMembers.jsx` displays roommate names, roles, and calculated balances. `Sidebar.jsx` supplies the dashboard navigation and sample room presentation.
- `client/src/main.jsx` mounts the React app. `App.css` and `index.css` contain the page styling.

New, edited, and deleted expenses exist only in the current React session. Refreshing the page restores the original sample data. Room creation replaces the sample household in the current session; there is no room API or database persistence here.

The existing `client/README.md` is a Vite template file and is intentionally left unchanged. This experiment-level README documents the SmartRoom implementation.

## Installation and setup

There are no backend environment variables or database services required. Install the client dependencies:

```powershell
Set-Location "24CS409- Web Programming IV\EXP 3\client"
npm install
```

## Execution instructions

Start the Vite development server:

```powershell
npm run dev
```

Open the local URL printed by Vite. Additional scripts configured in `client/package.json` are:

```powershell
npm run build
npm run lint
npm run preview
```

`build` creates a production bundle, `lint` runs Oxlint, and `preview` serves a previously built bundle. The package does not define an `npm test` script.

## Expected output

The browser shows a SmartRoom sign-in/sign-up presentation and, after form submission, a dashboard containing sample room members and balances, summary cards, an expense-entry form, and a recent-expenses table. Users can add, edit, and delete sample expenses and filter the table by category. The information is not backed by a server.

## Result

A component-based React frontend was created to demonstrate a roommate expense dashboard and local UI interactions using sample data.

## Conclusion

This experiment demonstrates React component composition, props, state, form handling, and conditional rendering. It establishes the SmartRoom frontend experience while clearly remaining a client-only prototype.