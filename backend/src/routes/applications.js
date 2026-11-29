const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { authenticate, authorize } = require('../middleware/auth');
const { getApplications, getApplication, createApplication,
        reviewApplication, deleteApplication, getFeeCategories } = require('../controllers/applicationController');

router.use(authenticate);
router.get('/',    getApplications);
router.get('/fee-categories', getFeeCategories);
router.get('/:id', getApplication);

router.post('/', authorize('student'), [
  body('fee_category_id').isInt().withMessage('Fee category required'),
  body('title').trim().notEmpty().withMessage('Title required'),
  body('amount_requested').isFloat({ min: 1 }).withMessage('Amount must be greater than 0'),
  body('academic_year').trim().notEmpty().withMessage('Academic year required'),
  body('reason').trim().isLength({ min: 20 }).withMessage('Reason must be at least 20 characters'),
], validate, createApplication);

router.put('/:id/review', authorize('admin'), [
  body('status').isIn(['under_review', 'approved', 'partially_approved', 'rejected'])
    .withMessage('Invalid status value'),
], validate, reviewApplication);

router.delete('/:id', deleteApplication);

module.exports = router;