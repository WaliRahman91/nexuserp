const router = require('express').Router();
const db = require('../db');

router.get('/', async (_, res) => {
  try {
    const r = await db.query(`SELECT d.*, e.first_name||' '||e.last_name AS manager_name
      FROM departments d LEFT JOIN employees e ON d.manager_id=e.employee_id ORDER BY d.dept_id`);
    res.json(r.rows);
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.get('/:id', async (req, res) => {
  try {
    const r = await db.query('SELECT * FROM departments WHERE dept_id=:1',[req.params.id]);
    if(!r.rows.length) return res.status(404).json({error:'Not found'});
    res.json(r.rows[0]);
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.post('/', async (req, res) => {
  const {dept_code,dept_name,parent_dept_id,manager_id} = req.body;
  try {
    const r = await db.query(
      `INSERT INTO departments(dept_code,dept_name,parent_dept_id,manager_id)
       VALUES(:1,:2,:3,:4) RETURNING dept_id INTO :5`,
      [dept_code,dept_name,parent_dept_id||null,manager_id||null,{type:'NUMBER',dir:3003}]
    );
    res.json({success:true, id: r.outBinds[0][0]});
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.put('/:id', async (req, res) => {
  const {dept_code,dept_name,parent_dept_id,manager_id} = req.body;
  try {
    await db.query(
      `UPDATE departments SET dept_code=:1,dept_name=:2,parent_dept_id=:3,manager_id=:4 WHERE dept_id=:5`,
      [dept_code,dept_name,parent_dept_id||null,manager_id||null,req.params.id]
    );
    res.json({success:true});
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM departments WHERE dept_id=:1',[req.params.id]);
    res.json({success:true});
  } catch(e){ res.status(500).json({error:e.message}); }
});

module.exports = router;