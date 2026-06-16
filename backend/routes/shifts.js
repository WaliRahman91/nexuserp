const router = require('express').Router();
const db = require('../db');
const { deleteOrder} = require('../Helper');
const oracledb = db.oracledb;
const { getNextId, generateCode } = require('../autoIdHelper');
router.get('/', async (_, res) => {
  try {
    const r = await db.query('SELECT * FROM shifts ORDER BY shift_id');
    res.json(r.rows);
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.post('/', async (req, res) => {
  const {shift_name, start_time, end_time, break_mins} = req.body;
  try {
    const newId = await getNextId('seq_shifts');
    await db.query(
      `INSERT INTO shifts(shift_id,shift_name,start_time,end_time,break_mins) 
       VALUES(:1,:2,:3,:4,:5)`,
      [newId, shift_name, start_time, end_time, break_mins||60]
    );
    res.json({success:true, id: newId});}catch(e){ res.status(500).json({error:e.message}); }
});

router.put('/:id', async (req, res) => {
  const {shift_name, start_time, end_time, break_mins} = req.body;
  try {
    await db.query('UPDATE shifts SET shift_name=:1,start_time=:2,end_time=:3,break_mins=:4 WHERE shift_id=:5',
      [shift_name, start_time, end_time, break_mins ? Number(break_mins) : 60, req.params.id]);
    res.json({success:true});
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.delete('/:id', async (req, res) => {
  try {
    await deleteOrder.shifts(req.params.id);
    res.json({success:true});
  } catch(e){ res.status(500).json({error:e.message}); }
});

module.exports = router;