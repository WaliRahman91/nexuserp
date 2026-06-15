const router = require('express').Router();
const db = require('../db');

router.get('/', async (_, res) => {
  try {
    const r = await db.query('SELECT * FROM leave_types ORDER BY leave_type_id');
    res.json(r.rows);
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.post('/', async (req, res) => {
  const {type_code,type_name,max_days_year,is_paid,carry_forward} = req.body;
  try {
    const r = await db.query(
      `INSERT INTO leave_types(type_code,type_name,max_days_year,is_paid,carry_forward)
       VALUES(:1,:2,:3,:4,:5) RETURNING leave_type_id INTO :6`,
      [type_code,type_name,max_days_year,is_paid??1,carry_forward??0,{type:'NUMBER',dir:3003}]
    );
    res.json({success:true, id: r.outBinds[0][0]});
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.put('/:id', async (req, res) => {
  const {type_code,type_name,max_days_year,is_paid,carry_forward} = req.body;
  try {
    await db.query(
      `UPDATE leave_types SET type_code=:1,type_name=:2,max_days_year=:3,is_paid=:4,carry_forward=:5 WHERE leave_type_id=:6`,
      [type_code,type_name,max_days_year,is_paid,carry_forward,req.params.id]
    );
    res.json({success:true});
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM leave_types WHERE leave_type_id=:1',[req.params.id]);
    res.json({success:true});
  } catch(e){ res.status(500).json({error:e.message}); }
});

module.exports = router;