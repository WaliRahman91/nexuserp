const router = require('express').Router();
const db = require('../db');

router.get('/', async (_, res) => {
  try {
    const r = await db.query(
      `SELECT ur.user_id, ur.role_id, u.username, ro.role_name
       FROM user_roles ur JOIN user_accounts u ON ur.user_id=u.user_id
       JOIN roles ro ON ur.role_id=ro.role_id ORDER BY u.username`
    );
    res.json(r.rows);
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.post('/', async (req, res) => {
  const {user_id, role_id} = req.body;
  try {
    await db.query('INSERT INTO user_roles(user_id,role_id) VALUES(:1,:2)',[user_id,role_id]);
    res.json({success:true});
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.delete('/', async (req, res) => {
  const {user_id, role_id} = req.body;
  try {
    await db.query('DELETE FROM user_roles WHERE user_id=:1 AND role_id=:2',[user_id,role_id]);
    res.json({success:true});
  } catch(e){ res.status(500).json({error:e.message}); }
});

module.exports = router;