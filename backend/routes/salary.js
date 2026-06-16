const router = require('express').Router();
const db = require('../db');
const { deleteOrder } = require('../helper');
const { getNextId } = require('../autoIdHelper');
const oracledb = db.oracledb;
router.get('/', async (req, res) => {
  try {
    const {employee_id} = req.query;
    let sql = `SELECT ss.*, e.first_name||' '||e.last_name AS emp_name FROM salary_structures ss JOIN employees e ON ss.employee_id=e.employee_id WHERE 1=1`;
    const binds = [];
    if(employee_id){ sql+=' AND ss.employee_id=:1'; binds.push(employee_id ? Number(employee_id) : null); }
    sql+=' ORDER BY ss.effective_date DESC';
    const r = await db.query(sql, binds);
    res.json(r.rows);
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.post('/', async (req, res) => {
  const {employee_id,effective_date,basic_salary,hra,transport_all,medical_all,other_all,currency} = req.body;
  try {
    await db.query('UPDATE salary_structures SET is_current=0 WHERE employee_id=:1',[employee_id ? Number(employee_id) : null]);
    const newId = await getNextId('seq_salary_structures');
    await db.query(
      `INSERT INTO salary_structures(structure_id,employee_id,effective_date,basic_salary,hra,transport_all,medical_all,other_all,currency,is_current)
       VALUES(:1,:2,TO_DATE(:3,'YYYY-MM-DD'),:4,:5,:6,:7,:8,:9,1)`,
      [newId, employee_id ? Number(employee_id) : null, effective_date, basic_salary ? Number(basic_salary) : null, hra ? Number(hra) : 0, transport_all ? Number(transport_all) : 0, medical_all ? Number(medical_all) : 0, other_all ? Number(other_all) : 0, currency||'PKR']
    );
    res.json({success:true, id: newId});
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.put('/:id', async (req, res) => {
  const {basic_salary,hra,transport_all,medical_all,other_all,currency} = req.body;
  try {
    await db.query(
      `UPDATE salary_structures SET basic_salary=:1,hra=:2,transport_all=:3,medical_all=:4,other_all=:5,currency=:6 WHERE structure_id=:7`,
      [basic_salary ? Number(basic_salary) : null, hra ? Number(hra) : 0, transport_all ? Number(transport_all) : 0, medical_all ? Number(medical_all) : 0, other_all ? Number(other_all) : 0, currency||'PKR', req.params.id]
    );
    res.json({success:true});
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.delete('/:id', async (req, res) => {
  try {
    await deleteOrder.salary(req.params.id);
    res.json({success:true});
  } catch(e){ res.status(500).json({error:e.message}); }
});

module.exports = router;