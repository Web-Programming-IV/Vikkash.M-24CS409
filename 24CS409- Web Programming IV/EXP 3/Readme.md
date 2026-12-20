# EXPERIMENT 03

## Title
Building the Frontend with React

## Aim
To build a React user interface for a shared-expense dashboard using components, state, and event handlers.

## Algorithm
1. Mount the React application in the browser using the Vite entry point.
2. Display the demonstration authentication screen and change to the dashboard after its form is submitted.
3. Initialize the dashboard with sample room-member and expense data held in React state.
4. Calculate total expenses and each member's equal-share balance from the current state.
5. Use the expense form to add or edit an expense and the expense table to filter or delete records.
6. Render the member list, balances, summary cards, and expense table from the current state.

## Software Required
Node.js, npm, React, React DOM, Vite, JavaScript, HTML, CSS, and a web browser.

## Program
The main state and dashboard logic are in `client/src/App.jsx`. Reusable interface components are in `client/src/components/`, and `client/src/main.jsx` mounts the application. This experiment is a frontend demonstration: it does not use a backend or persist data to MongoDB.

The dashboard initializes expenses in React state and derives the total from that state:

```jsx
const [expenses, setExpenses] = useState(initialExpenses);
const totalExpenses = expenses.reduce(
  (total, expense) => total + expense.amount,
  0,
);
```

The application passes members and expenses to `RoomMembers`, `ExpenseForm`, and `ExpenseTable`. Expense changes remain in the current browser session.

## Output
After submitting the demonstration authentication form, the browser displays sample room members, balances, summary cards, an expense form, and an expense table. Expense additions, edits, deletions, and category filtering affect the in-memory sample data. Refreshing restores the initial data. No execution screenshot is included in this README.

## Result
A component-based React frontend was implemented to demonstrate an interactive shared-expense dashboard using sample data and local state.

## Date of Submission
20/12/2026
