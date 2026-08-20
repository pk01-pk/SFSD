const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { authenticate, authorize } = require('../middleware/auth');
const { getSponsorships, getSponsorship, createSponsorship,
        updateSponsorship, getSuggestedMatches } = require('../controllers/sponsorshipController');

router.use(authenticate);

// NOTE: this must come before the '/:id' route below, otherwise Express
// would treat "suggested-matches" as an :id value and never reach this handler.
router.get('/suggested-matches', authorize('admin'), getSuggestedMatches);

router.get('/',    getSponsorships);
router.get('/:id', getSponsorship);

router.post('/', authorize('admin'), [
  body('donor_id').isInt().withMessage('Donor ID required'),
  body('student_id').isInt().withMessage('Student ID required'),
  body('amount').isFloat({ min: 1 }).withMessage('Amount must be greater than 0'),
  body('academic_year').trim().notEmpty().withMessage('Academic year required'),
], validate, createSponsorship);

router.put('/:id', authorize('admin'), updateSponsorship);

module.exports = router;
