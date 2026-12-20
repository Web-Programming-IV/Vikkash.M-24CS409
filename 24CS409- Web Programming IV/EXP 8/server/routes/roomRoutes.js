const express = require('express');
const roomController = require('../controllers/roomController');
const authenticateToken = require('../middleware/authMiddleware');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.use(authenticateToken);
router.get('/', asyncHandler(roomController.getRooms));
router.get('/:roomId', asyncHandler(roomController.getRoom));

module.exports = router;

