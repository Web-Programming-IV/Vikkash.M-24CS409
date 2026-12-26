const mongoose = require('mongoose');
const Expense = require('../models/Expense');

async function connectDB() {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is not configured. Copy .env.example to .env and set it.');
  }

  await mongoose.connect(process.env.MONGO_URI);
  await Expense.createIndexes();
  console.log('Connected to MongoDB and verified the expense indexes.');
}

module.exports = connectDB;
