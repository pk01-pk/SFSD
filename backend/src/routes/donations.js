const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { authenticate, authorize } = require('../middleware/auth');
const { run, get } = require('../config/database');
const { getDonations, createDonation,
        confirmDonation, getDonationSummary } = require('../controllers/donationController');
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

  // Confirming uses the existing controller (updates totals and sends notifications)
  if (payment_status === 'completed') {
    return confirmDonation(req, res);
  }

  // Rejecting
  try {
    const donation = await get('SELECT * FROM donations WHERE id = ?', [req.params.id]);
    if (!donation || donation.payment_status !== 'pending') {
      return res.status(404).json({ message: 'Pending donation not found' });
    }
    await run("UPDATE donations SET payment_status = 'failed' WHERE id = ?", [req.params.id]);
    return res.json({ message: 'Updated' });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

module.exports = router;