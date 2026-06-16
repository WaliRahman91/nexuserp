const router = require('express').Router();
const db = require('../db');
const { deleteOrder, getNextId } = require('../Helper');


router.get('/', async (_, res) => {
  try {
    const r = await db.query('SELECT perm_id, perm_resource, action, created_at FROM app_permissions ORDER BY perm_id');
    res.json(r.rows);
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.post('/', async (req, res) => {
  const {perm_resource, action} = req.body;
  try {
    const r = await db.query(
      `INSERT INTO app_permissions(perm_resource,action) VALUES(:1,:2) RETURNING perm_id INTO :3`,
      [perm_resource, action, {dir: 3003, type: 2002}]
    );
    res.json({success:true, id: r.outBinds[0][0]});
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.delete('/:id', async (req, res) => {
  try {
    await deleteOrder.permissions(req.params.id);
    res.json({success:true});
  } catch(e){ res.status(500).json({error:e.message}); }
});

module.exports = router;