const { run } = require('../config/database');

async function audit(req, action, resource, resourceId = null, details = null) {
  try {
    await run(
      `INSERT INTO audit_logs (user_id, action, resource, resource_id, details, ip_address)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        req.user?.id || null,
        action,
        resource,
        resourceId,
        details ? JSON.stringify(details) : null,
        req.ip || null
      ]
    );
  } catch (err) {
    console.error('[AUDIT] Failed to write log:', err.message);
  }
}

module.exports = { audit };