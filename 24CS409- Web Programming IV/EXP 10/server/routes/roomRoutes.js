const express = require('express');
const roomController = require('../controllers/roomController');
const authenticateToken = require('../middleware/authMiddleware');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.use(authenticateToken);
router.get('/', asyncHandler(roomController.getRooms));
router.post('/', asyncHandler(roomController.createRoom));
router.get('/:roomId/activities', asyncHandler(roomController.getRoomActivities));
router.get('/:roomId', asyncHandler(roomController.getRoom));
router.post('/:roomId/members', asyncHandler(roomController.addRoomMembers));

module.exports = router;
