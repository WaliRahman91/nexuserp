const router = require('express').Router();
const db = require('../db');

router.get('/', async (_, res) => {
  try {
    const r = await db.query('SELECT * FROM app_permissions ORDER BY perm_id');
    res.json(r.rows);
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.post('/', async (req, res) => {
  const {resource, action} = req.body;
  try {
    const r = await db.query(
      `INSERT INTO app_permissions(resource,action) VALUES(:1,:2) RETURNING perm_id INTO :3`,
      [resource, action, {type:'NUMBER',dir:3003}]
    );
    res.json({success:true, id: r.outBinds[0][0]});
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM app_permissions WHERE perm_id=:1',[req.params.id]);
    res.json({success:true});
  } catch(e){ res.status(500).json({error:e.message}); }
});

module.exports = router;