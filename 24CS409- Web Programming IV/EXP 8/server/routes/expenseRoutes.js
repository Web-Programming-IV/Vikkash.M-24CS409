const express = require('express');
const expenseController = require('../controllers/expenseController');
const authenticateToken = require('../middleware/authMiddleware');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.use(authenticateToken);
router.get('/room/:roomId/balances', asyncHandler(expenseController.getRoomBalances));
router.get('/room/:roomId', asyncHandler(expenseController.getRoomExpenses));

module.exports = router;

