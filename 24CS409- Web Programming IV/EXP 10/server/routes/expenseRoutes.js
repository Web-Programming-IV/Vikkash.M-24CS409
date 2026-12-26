const express = require('express');
const expenseController = require('../controllers/expenseController');
const authenticateToken = require('../middleware/authMiddleware');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.use(authenticateToken);
router.post('/', asyncHandler(expenseController.createExpense));
router.get('/room/:roomId/balances', asyncHandler(expenseController.getRoomBalances));
router.get('/room/:roomId', asyncHandler(expenseController.getRoomExpenses));
router.patch('/:expenseId/payment', asyncHandler(expenseController.updatePayment));
router.put('/:expenseId', asyncHandler(expenseController.updateExpense));
router.delete('/:expenseId', asyncHandler(expenseController.deleteExpense));

module.exports = router;
