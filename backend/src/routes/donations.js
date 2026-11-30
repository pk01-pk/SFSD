const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { authenticate, authorize } = require('../middleware/auth');
const db = require('../config/db'); // CHECK: open src/config and use the exact filename there
const { getDonations, createDonation,
        getDonationSummary } = require('../controllers/donationController');

router.use(authenticate);
router.get('/',          getDonations);
router.get('/summary',   authorize('admin'), getDonationSummary);

router.post('/', authorize('donor', 'admin'), [
  body('amount').isFloat({ min: 1 }).withMessage('Amount must be greater than 0'),
  body('payment_method')
    .isIn(['mpesa', 'bank_transfer', 'card', 'cash', 'cheque', 'other'])
    .withMessage('Invalid payment method'),
], validate, createDonation);

router.patch('/:id/status', authorize('admin'), async (req, res) => {
  const { payment_status } = req.body;
  if (!['completed', 'failed'].includes(payment_status)) {
    return res.status(400).json({ message: 'Invalid status' });
  }
  try {
    const [r] = await db.query(
      `UPDATE donations
          SET payment_status = ?
        WHERE id = ? AND payment_status = 'pending'`,
      [payment_status, req.params.id]
    );
    if (!r.affectedRows) {
      return res.status(404).json({ message: 'Pending donation not found' });
    }
    res.json({ message: 'Updated' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;