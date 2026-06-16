const router = require('express').Router();
const db = require('../db');
const { deleteOrder } = require('../Helper');
const { getNextId, generateCode } = require('../autoIdHelper');


// GET all employees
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

// GET single employee
router.get('/:id', async (req, res) => {
  try {
    const r = await db.query('SELECT * FROM employees WHERE employee_id=:1',[req.params.id]);
    if(!r.rows.length) return res.status(404).json({error:'Not found'});
    res.json(r.rows[0]);
  } catch(e){ res.status(500).json({error:e.message}); }
});

// GET next available emp_code
router.get('/next-code', async (_, res) => {
  try {
    const code = await generateCode('employees');
    res.json({ next_code: code.code });
  } catch(e){ res.status(500).json({error:e.message}); }
});

// POST new employee - auto-generates emp_code
router.post('/', async (req, res) => {
  const {first_name,last_name,national_id,email,phone,date_of_birth,
         gender,hire_date,dept_id,position_id,manager_id,employment_type,status} = req.body;
  try {
    const { code } = await generateCode('employees');
    const newId = await getNextId('seq_employees');
    await db.query(
      `INSERT INTO employees(employee_id,emp_code,first_name,last_name,national_id,email,phone,
        date_of_birth,gender,hire_date,dept_id,position_id,manager_id,employment_type,status)
       VALUES(:1,:2,:3,:4,:5,:6,:7,TO_DATE(:8,'YYYY-MM-DD'),:9,TO_DATE(:10,'YYYY-MM-DD'),:11,:12,:13,:14,:15)`,
      [newId, code, first_name, last_name, national_id||null, email, phone||null,
       date_of_birth||null, gender||null, hire_date,
       dept_id ? Number(dept_id) : null,
       position_id ? Number(position_id) : null,
       manager_id ? Number(manager_id) : null,
       employment_type||'FULL_TIME', status||'ACTIVE']
    );
    res.json({success:true, id: newId, emp_code: code});
  } catch(e){ 
    console.error('POST error:', e.message);
    res.status(500).json({error:e.message}); 
  }
});

// PUT update employee
router.put('/:id', async (req, res) => {
  const {first_name,last_name,email,phone,dept_id,position_id,
         manager_id,employment_type,status,termination_dt} = req.body;
  try {
    await db.query(
      `UPDATE employees SET first_name=:1,last_name=:2,email=:3,phone=:4,
        dept_id=:5,position_id=:6,manager_id=:7,employment_type=:8,status=:9,
        termination_dt=TO_DATE(:10,'YYYY-MM-DD'),updated_at=SYSTIMESTAMP
       WHERE employee_id=:11`,
      [first_name,last_name,email,phone||null,
       dept_id ? Number(dept_id) : null,
       position_id ? Number(position_id) : null,
       manager_id ? Number(manager_id) : null,
       employment_type,status,termination_dt||null,req.params.id]
    );
    res.json({success:true});
  } catch(e){ res.status(500).json({error:e.message}); }
});

// DELETE employee with cascade
router.delete('/:id', async (req, res) => {
  try {
    await deleteOrder.employees(req.params.id);
    res.json({success:true});
  } catch(e){ res.status(500).json({error:e.message}); }
});

module.exports = router;
