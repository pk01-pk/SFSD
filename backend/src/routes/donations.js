const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { authenticate, authorize } = require('../middleware/auth');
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

router.put('/:id/confirm', authorize('admin'), confirmDonation);

module.exports = router;