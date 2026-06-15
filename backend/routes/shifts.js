const router = require('express').Router();
const db = require('../db');

router.get('/', async (_, res) => {
  try {
    const r = await db.query('SELECT * FROM shifts ORDER BY shift_id');
    res.json(r.rows);
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.post('/', async (req, res) => {
  const {shift_name, start_time, end_time, break_mins} = req.body;
  try {
    const r = await db.query(
      `INSERT INTO shifts(shift_name,start_time,end_time,break_mins) VALUES(:1,:2,:3,:4) RETURNING shift_id INTO :5`,
      [shift_name, start_time, end_time, break_mins||60, {type:'NUMBER',dir:3003}]
    );
    res.json({success:true, id: r.outBinds[0][0]});
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.put('/:id', async (req, res) => {
  const {shift_name, start_time, end_time, break_mins} = req.body;
  try {
    await db.query('UPDATE shifts SET shift_name=:1,start_time=:2,end_time=:3,break_mins=:4 WHERE shift_id=:5',
      [shift_name, start_time, end_time, break_mins||60, req.params.id]);
    res.json({success:true});
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM shifts WHERE shift_id=:1',[req.params.id]);
    res.json({success:true});
  } catch(e){ res.status(500).json({error:e.message}); }
});

module.exports = router;