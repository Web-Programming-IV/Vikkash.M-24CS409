const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema(
  {
    room: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Room',
      required: true,
      index: true,
    },
    actor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    type: {
      type: String,
      required: true,
      enum: [
        'room.created',
        'expense.created',
        'expense.updated',
        'expense.deleted',
        'payment.completed',
        'member.joined',
      ],
    },
    message: {
      type: String,
      required: true,
      maxlength: 240,
    },
    expenseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Expense',
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

activitySchema.index({ room: 1, createdAt: -1 });

module.exports = mongoose.model('Activity', activitySchema);
