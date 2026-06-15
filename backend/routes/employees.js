const router = require('express').Router();
const db = require('../db');

router.get('/', async (_, res) => {
  try {
    const r = await db.query(
      `SELECT e.*, d.dept_name, p.title AS position_title,
              m.first_name||' '||m.last_name AS manager_name
       FROM employees e
       LEFT JOIN departments d ON e.dept_id=d.dept_id
       LEFT JOIN job_positions p ON e.position_id=p.position_id
       LEFT JOIN employees m ON e.manager_id=m.employee_id
       ORDER BY e.employee_id`
    );
    res.json(r.rows);
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.get('/:id', async (req, res) => {
  try {
    const r = await db.query('SELECT * FROM employees WHERE employee_id=:1',[req.params.id]);
    if(!r.rows.length) return res.status(404).json({error:'Not found'});
    res.json(r.rows[0]);
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.post('/', async (req, res) => {
  const {emp_code,first_name,last_name,national_id,email,phone,date_of_birth,
         gender,hire_date,dept_id,position_id,manager_id,employment_type,status} = req.body;
  try {
    const r = await db.query(
      `INSERT INTO employees(emp_code,first_name,last_name,national_id,email,phone,
        date_of_birth,gender,hire_date,dept_id,position_id,manager_id,employment_type,status)
       VALUES(:1,:2,:3,:4,:5,:6,TO_DATE(:7,'YYYY-MM-DD'),:8,TO_DATE(:9,'YYYY-MM-DD'),:10,:11,:12,:13,:14)
       RETURNING employee_id INTO :15`,
      [emp_code,first_name,last_name,national_id||null,email,phone||null,
       date_of_birth||null,gender||null,hire_date,dept_id,position_id,
       manager_id||null,employment_type||'FULL_TIME',status||'ACTIVE',
       {type:'NUMBER',dir:3003}]
    );
    res.json({success:true, id: r.outBinds[0][0]});
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.put('/:id', async (req, res) => {
  const {first_name,last_name,email,phone,dept_id,position_id,
         manager_id,employment_type,status,termination_dt} = req.body;
  try {
    await db.query(
      `UPDATE employees SET first_name=:1,last_name=:2,email=:3,phone=:4,
        dept_id=:5,position_id=:6,manager_id=:7,employment_type=:8,status=:9,
        termination_dt=TO_DATE(:10,'YYYY-MM-DD'),updated_at=SYSTIMESTAMP
       WHERE employee_id=:11`,
      [first_name,last_name,email,phone||null,dept_id,position_id,
       manager_id||null,employment_type,status,termination_dt||null,req.params.id]
    );
    res.json({success:true});
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM employees WHERE employee_id=:1',[req.params.id]);
    res.json({success:true});
  } catch(e){ res.status(500).json({error:e.message}); }
});

module.exports = router;