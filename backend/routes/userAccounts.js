const router = require('express').Router();
const db = require('../db');
const { deleteOrder } = require('../helper');
const { getNextId } = require('../autoIdHelper');
const oracledb = db.oracledb;
router.get('/', async (_, res) => {
  try {
    const r = await db.query(
      `SELECT u.user_id, u.employee_id, u.username, u.is_active, u.last_login, u.created_at,
              e.first_name||' '||e.last_name AS emp_name
       FROM user_accounts u JOIN employees e ON u.employee_id=e.employee_id ORDER BY u.user_id`
    );
    res.json(r.rows);
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.post('/', async (req, res) => {
  const {employee_id, username, password_hash} = req.body;
  try {
    const newId = await getNextId('seq_user_accounts');
    await db.query(
      `INSERT INTO user_accounts(user_id,employee_id,username,password_hash)
       VALUES(:1,:2,:3,:4)`,
      [newId, employee_id ? Number(employee_id) : null, username, password_hash]
    );
    res.json({success:true, id: newId});
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.put('/:id', async (req, res) => {
  const {username, is_active} = req.body;
  try {
    await db.query(
      `UPDATE user_accounts SET username=:1,is_active=:2 WHERE user_id=:3`,
      [username, is_active !== undefined ? Number(is_active) : 1, req.params.id]
    );
    res.json({success:true});
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.delete('/:id', async (req, res) => {
  try {
    await deleteOrder.userAccounts(req.params.id);
    res.json({success:true});
  } catch(e){ res.status(500).json({error:e.message}); }
});

module.exports = router;