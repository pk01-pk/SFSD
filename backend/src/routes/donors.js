const router = require('express').Router();
const { authenticate, authorize } = require('../middleware/auth');
const { getAllDonors, getMyProfile, getDonor,
        updateMyProfile, getMyStudents } = require('../controllers/donorController');

router.use(authenticate);
router.get('/',            authorize('admin'),          getAllDonors);
router.get('/me',          authorize('donor'),          getMyProfile);
router.put('/me',          authorize('donor'),          updateMyProfile);
router.get('/me/students', authorize('donor'),          getMyStudents);
router.get('/:id',         authorize('admin', 'donor'), getDonor);

module.exports = router;