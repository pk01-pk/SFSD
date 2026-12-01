const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { getPublicStats, sendContact } = require('../controllers/publicController');

// No authentication here: these are used by visitors on the landing page.
router.get('/stats', getPublicStats);

router.post('/contact', [
  body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Please enter your name'),
  body('email').trim().isEmail().withMessage('Please enter a valid email address'),
  body('message').trim().isLength({ min: 10, max: 2000 })
    .withMessage('Your message must be between 10 and 2000 characters'),
], validate, sendContact);

module.exports = router;