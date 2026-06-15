const router = require('express').Router();
const db = require('../db');

router.get('/', async (_, res) => {
  try {
    const r = await db.query('SELECT * FROM roles ORDER BY role_id');
    res.json(r.rows);
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.post('/', async (req, res) => {
  const {role_name, description} = req.body;
  try {
    const r = await db.query(
      `INSERT INTO roles(role_name,description) VALUES(:1,:2) RETURNING role_id INTO :3`,
      [role_name, description||null, {type:'NUMBER',dir:3003}]
    );
    res.json({success:true, id: r.outBinds[0][0]});
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.put('/:id', async (req, res) => {
  const {role_name, description} = req.body;
  try {
    await db.query('UPDATE roles SET role_name=:1,description=:2 WHERE role_id=:3',
      [role_name, description||null, req.params.id]);
    res.json({success:true});
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM roles WHERE role_id=:1',[req.params.id]);
    res.json({success:true});
  } catch(e){ res.status(500).json({error:e.message}); }
});

module.exports = router;