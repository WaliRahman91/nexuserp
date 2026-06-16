const router = require('express').Router();
const db = require('../db');
const { deleteOrder } = require('../helper');
const { getNextId, generateCode } = require('../autoIdHelper');
const oracledb = db.oracledb;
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
  const {dept_name,parent_dept_id,manager_id} = req.body;
  try {
    const { code } = await generateCode('departments');
    const newId = await getNextId('seq_departments');
    await db.query(
      `INSERT INTO departments(dept_id,dept_code,dept_name,parent_dept_id,manager_id)
       VALUES(:1,:2,:3,:4,:5)`,
      [newId, code, dept_name, parent_dept_id ? Number(parent_dept_id) : null, manager_id ? Number(manager_id) : null]
    );
    res.json({success:true, id: newId, dept_code: code});
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.put('/:id', async (req, res) => {
  const {dept_name,parent_dept_id,manager_id} = req.body;
  try {
    await db.query(
      `UPDATE departments SET dept_name=:1,parent_dept_id=:2,manager_id=:3 WHERE dept_id=:4`,
      [dept_name, parent_dept_id ? Number(parent_dept_id) : null, manager_id ? Number(manager_id) : null, req.params.id]
    );
    res.json({success:true});
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.delete('/:id', async (req, res) => {
  try {
    await deleteOrder.departments(req.params.id);
    res.json({success:true});
  } catch(e){ res.status(500).json({error:e.message}); }
});

module.exports = router;