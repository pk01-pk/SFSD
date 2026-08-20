const router = require('express').Router();
const { authenticate, authorize } = require('../middleware/auth');
const { getDashboard, getUsers, toggleUserActive, rejectUser,
        getFeeCategories, createFeeCategory, updateFeeCategory,
        getAuditLogs, broadcastNotification, exportReport } = require('../controllers/adminController');
router.use(authenticate, authorize('admin'));
router.get('/dashboard',               getDashboard);
router.get('/users',                   getUsers);
router.put('/users/:id/toggle-active', toggleUserActive);
router.delete('/users/:id/reject',     rejectUser);
router.get('/fee-categories',          getFeeCategories);
router.post('/fee-categories',         createFeeCategory);
router.put('/fee-categories/:id',      updateFeeCategory);
router.get('/audit-logs',              getAuditLogs);
router.post('/broadcast-notification', broadcastNotification);
router.get('/reports/export',          exportReport);

module.exports = router;