const router = require('express').Router();
const db = require('../db');
const { deleteOrder, getNextId } = require('../Helper');

const oracledb = db.oracledb;
router.get('/', async (_, res) => {
  try {
    const r = await db.query(
      `SELECT rp.role_id, rp.perm_id, ro.role_name, p.perm_resource, p.action
       FROM role_permissions rp
       JOIN roles ro ON rp.role_id=ro.role_id
       JOIN app_permissions p ON rp.perm_id=p.perm_id
       ORDER BY ro.role_name, p.perm_resource`
    );
    res.json(r.rows);
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.post('/', async (req, res) => {
  const {role_id, perm_id} = req.body;
  try {
    await db.query('INSERT INTO role_permissions(role_id,perm_id) VALUES(:1,:2)',
      [role_id ? Number(role_id) : null, perm_id ? Number(perm_id) : null]);
    res.json({success:true});
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.delete('/', async (req, res) => {
  const {role_id, perm_id} = req.body;
  try {
    await deleteOrder.rolePermissions(role_id, perm_id);
    res.json({success:true});
  } catch(e){ res.status(500).json({error:e.message}); }
});

module.exports = router;