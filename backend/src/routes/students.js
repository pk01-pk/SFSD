const router = require('express').Router();
const { authenticate, authorize } = require('../middleware/auth');
const { getAllStudents, getStudent, getMyProfile,
        updateMyProfile, updateStudent, deleteStudent } = require('../controllers/studentController');

router.use(authenticate);
router.get('/',       authorize('admin', 'donor'),              getAllStudents);
router.get('/me',     authorize('student'),                     getMyProfile);
router.put('/me',     authorize('student'),                     updateMyProfile);
router.get('/:id',    authorize('admin', 'student', 'donor'),  getStudent);
router.put('/:id',    authorize('admin'),                       updateStudent);
router.delete('/:id', authorize('admin'),                       deleteStudent);

module.exports = router;