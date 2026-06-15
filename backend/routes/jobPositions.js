const router = require('express').Router();
const db = require('../db');

router.get('/', async (_, res) => {
  try {
    const r = await db.query('SELECT * FROM job_positions ORDER BY position_id');
    res.json(r.rows);
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.post('/', async (req, res) => {
  const {position_code,title,job_level,min_salary,max_salary} = req.body;
  try {
    const r = await db.query(
      `INSERT INTO job_positions(position_code,title,job_level,min_salary,max_salary)
       VALUES(:1,:2,:3,:4,:5) RETURNING position_id INTO :6`,
      [position_code,title,job_level,min_salary,max_salary,{type:'NUMBER',dir:3003}]
    );
    res.json({success:true, id: r.outBinds[0][0]});
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.put('/:id', async (req, res) => {
  const {position_code,title,job_level,min_salary,max_salary} = req.body;
  try {
    await db.query(
      `UPDATE job_positions SET position_code=:1,title=:2,job_level=:3,min_salary=:4,max_salary=:5 WHERE position_id=:6`,
      [position_code,title,job_level,min_salary,max_salary,req.params.id]
    );
    res.json({success:true});
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM job_positions WHERE position_id=:1',[req.params.id]);
    res.json({success:true});
  } catch(e){ res.status(500).json({error:e.message}); }
});

module.exports = router;