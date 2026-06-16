const db = require('../db');

function authorize(resource, action) {
  return async (req, res, next) => {
    const userId = req.user?.userId;
    if (!userId) return res.status(401).json({ error: 'Not authenticated' });
    
    const result = await db.query(
      `SELECT 1 FROM user_roles ur 
       JOIN role_permissions rp ON ur.role_id = rp.role_id
       JOIN app_permissions p ON rp.perm_id = p.perm_id
       WHERE ur.user_id = :1 AND p.resource = :2 AND p.action = :3`,
      [userId, resource, action]
    );
    
    if (!result.rows.length) return res.status(403).json({ error: 'Permission denied' });
    next();
  };
}

module.exports = { authorize };