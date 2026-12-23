const express = require('express');
const analyticsController = require('../controllers/analyticsController');
const authenticateToken = require('../middleware/authMiddleware');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.use(authenticateToken);
router.get('/rooms/:roomId/expenses/explain', asyncHandler(analyticsController.explainRoomExpenses));
router.get('/rooms/:roomId/indexes', asyncHandler(analyticsController.getExpenseIndexes));
router.get('/rooms/:roomId/expenses', asyncHandler(analyticsController.getRoomExpenses));
router.get('/rooms/:roomId/summary', asyncHandler(analyticsController.getRoomSummary));

module.exports = router;
