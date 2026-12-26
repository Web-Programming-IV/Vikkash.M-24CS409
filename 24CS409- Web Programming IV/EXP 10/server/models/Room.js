const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema(
  {
    roomName: { type: String, required: true, trim: true, maxlength: 100 },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true },
);

roomSchema.index({ members: 1, createdAt: -1 }, { name: 'room_members_created' });

module.exports = mongoose.models.Room || mongoose.model('Room', roomSchema);
