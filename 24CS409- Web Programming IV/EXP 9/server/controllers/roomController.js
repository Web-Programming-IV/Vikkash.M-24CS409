const Room = require('../models/Room');

async function getRooms(req, res) {
  const rooms = await Room.find({ members: req.userId })
    .select('roomName members createdAt')
    .sort({ createdAt: -1 });

  return res.json({
    rooms: rooms.map((room) => ({
      id: room._id.toString(),
      roomName: room.roomName,
      memberCount: room.members.length,
      createdAt: room.createdAt,
    })),
  });
}

module.exports = { getRooms };
