const { run, get, all } = require('../config/database');
const { success, error } = require('../utils/response');

const getNotifications = async (req, res) => {
  try {
    const { page = 1, limit = 20, unread_only } = req.query;
    const safeLimit  = Math.min(parseInt(limit) || 20, 100);
    const safePage   = Math.max(parseInt(page) || 1, 1);
    const safeOffset = (safePage - 1) * safeLimit;
    const params = [req.user.id];

    let where = 'WHERE user_id = ?';
    if (unread_only === 'true') { where += ' AND is_read = 0'; }

    const countRow    = await get(`SELECT COUNT(*) AS total FROM notifications ${where}`, params);
    const unreadCount = await get(
      'SELECT COUNT(*) AS count FROM notifications WHERE user_id = ? AND is_read = 0', [req.user.id]
    );
      const notifications = await all(
      `SELECT * FROM notifications ${where} ORDER BY created_at DESC LIMIT ${safeLimit} OFFSET ${safeOffset}`,
      params
    );

    return res.json({
      success: true, message: 'Success',
      data: notifications, unread_count: unreadCount.count,
      pagination: {
      total: countRow.total, page: safePage,
      limit: safeLimit, pages: Math.ceil(countRow.total / safeLimit)
      }
    });
  } catch (err) {
    return error(res, err.message, 500);
  }
};

const markRead = async (req, res) => {
  try {
    const { id } = req.params;
    const notif = await get(
      'SELECT id FROM notifications WHERE id = ? AND user_id = ?', [id, req.user.id]
    );
    if (!notif) return error(res, 'Notification not found.', 404);
    await run('UPDATE notifications SET is_read = 1 WHERE id = ?', [id]);
    return success(res, {}, 'Marked as read.');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

const markAllRead = async (req, res) => {
  try {
    await run('UPDATE notifications SET is_read = 1 WHERE user_id = ?', [req.user.id]);
    return success(res, {}, 'All notifications marked as read.');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

const deleteNotification = async (req, res) => {
  try {
    const { id } = req.params;
    const notif = await get(
      'SELECT id FROM notifications WHERE id = ? AND user_id = ?', [id, req.user.id]
    );
    if (!notif) return error(res, 'Notification not found.', 404);
    await run('DELETE FROM notifications WHERE id = ?', [id]);
    return success(res, {}, 'Notification deleted.');
  } catch (err) {
    return error(res, err.message, 500);
  }
};

module.exports = { getNotifications, markRead, markAllRead, deleteNotification };