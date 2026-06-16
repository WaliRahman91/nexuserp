const router = require('express').Router();
const db = require('../db');
const { deleteOrder } = require('../Helper');
const { getNextId, generateCode } = require('../autoIdHelper');
const oracledb = db.oracledb;

router.get('/', async (_, res) => {
  try {
    const r = await db.query('SELECT * FROM job_positions ORDER BY position_id');
    res.json(r.rows);
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.post('/', async (req, res) => {
  const {title,job_level,min_salary,max_salary} = req.body;
  try {
    const { code } = await generateCode('jobPositions');
    const newId = await getNextId('seq_job_positions');
    await db.query(
      `INSERT INTO job_positions(position_id,position_code,title,job_level,min_salary,max_salary)
       VALUES(:1,:2,:3,:4,:5,:6)`,
      [newId, code, title, job_level, min_salary ? Number(min_salary) : null, max_salary ? Number(max_salary) : null]
    );
    res.json({success:true, id: newId, position_code: code});
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.put('/:id', async (req, res) => {
  const {title,job_level,min_salary,max_salary} = req.body;
  try {
    await db.query(
      `UPDATE job_positions SET title=:1,job_level=:2,min_salary=:3,max_salary=:4 WHERE position_id=:5`,
      [title, job_level, min_salary ? Number(min_salary) : null, max_salary ? Number(max_salary) : null, req.params.id]
    );
    res.json({success:true});
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.delete('/:id', async (req, res) => {
  try {
    await deleteOrder.jobPositions(req.params.id);
    res.json({success:true});
  } catch(e){ res.status(500).json({error:e.message}); }
});

module.exports = router;
