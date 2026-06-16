const router = require('express').Router();
const db = require('../db');
const { deleteOrder } = require('../helper');
const { getNextId } = require('../autoIdHelper');
const oracledb = db.oracledb;
router.get('/', async (_, res) => {
  try {
    const r = await db.query('SELECT perm_id, perm_resource, action, created_at FROM app_permissions ORDER BY perm_id');
    res.json(r.rows);
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.post('/', async (req, res) => {
  const {perm_resource, action} = req.body;
  try {
    const newId = await getNextId('seq_app_permissions');
    await db.query(
      `INSERT INTO app_permissions(perm_id,perm_resource,action)
       VALUES(:1,:2,:3)`,
      [newId, perm_resource, action]
    );
    res.json({success:true, id: newId});
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.delete('/:id', async (req, res) => {
  try {
    await deleteOrder.permissions(req.params.id);
    res.json({success:true});
  } catch(e){ res.status(500).json({error:e.message}); }
});

module.exports = router;