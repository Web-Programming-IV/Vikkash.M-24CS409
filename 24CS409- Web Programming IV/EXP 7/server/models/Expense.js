const mongoose = require('mongoose');

const expenseShareSchema = new mongoose.Schema(
  {
    member: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    paid: {
      type: Boolean,
      default: false,
    },
    paidAt: {
      type: Date,
      default: null,
    },
  },
  { _id: false },
);

const expenseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    amount: {
      type: Number,
      required: true,
      min: 0.01,
    },
    category: {
      type: String,
      required: true,
      enum: ['Rent', 'Groceries', 'Electricity', 'Wi-Fi', 'Maintenance', 'Other'],
    },
    paidBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    room: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Room',
      required: true,
      index: true,
    },
    splitType: {
      type: String,
      enum: ['equal', 'unequal'],
      default: 'equal',
      required: true,
    },
    shares: {
      type: [expenseShareSchema],
      required: true,
      validate: {
        validator(shares) {
          return Array.isArray(shares) && shares.length > 0;
        },
        message: 'Expense shares are required.',
      },
    },
    date: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model('Expense', expenseSchema);
