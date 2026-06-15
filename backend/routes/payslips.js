const router = require('express').Router();
const db = require('../db');

router.get('/', async (req, res) => {
  try {
    const {run_id, employee_id} = req.query;
    let sql = `SELECT ps.*, e.first_name||' '||e.last_name AS emp_name, pr.pay_period
               FROM payslips ps JOIN employees e ON ps.employee_id=e.employee_id
               JOIN payroll_runs pr ON ps.run_id=pr.run_id WHERE 1=1`;
    const binds = []; let i = 1;
    if(run_id)     { sql+=` AND ps.run_id=:${i++}`; binds.push(run_id); }
    if(employee_id){ sql+=` AND ps.employee_id=:${i++}`; binds.push(employee_id); }
    sql+=' ORDER BY pr.pay_period DESC';
    const r = await db.query(sql, binds);
    res.json(r.rows);
  } catch(e){ res.status(500).json({error:e.message}); }
});
router.post('/', async (req, res) => {
  const {run_id,employee_id,basic_salary,total_allowances,overtime_pay,gross_pay,income_tax,provident_fund,other_deductions,total_deductions,net_pay,working_days,leave_days,absent_days} = req.body;
  try {
    await db.query(`INSERT INTO payslips(run_id,employee_id,basic_salary,total_allowances,overtime_pay,gross_pay,income_tax,provident_fund,other_deductions,total_deductions,net_pay,working_days,leave_days,absent_days)
      VALUES(:1,:2,:3,:4,:5,:6,:7,:8,:9,:10,:11,:12,:13,:14)`,
      [run_id,employee_id,basic_salary,total_allowances||0,overtime_pay||0,gross_pay,income_tax||0,provident_fund||0,other_deductions||0,total_deductions,net_pay,working_days||null,leave_days||null,absent_days||null]);
    res.json({success:true});
  } catch(e){ res.status(500).json({error:e.message}); }
});
router.put('/:id', async (req, res) => {
  const {basic_salary,total_allowances,overtime_pay,gross_pay,income_tax,provident_fund,other_deductions,total_deductions,net_pay} = req.body;
  try {
    await db.query('UPDATE payslips SET basic_salary=:1,total_allowances=:2,overtime_pay=:3,gross_pay=:4,income_tax=:5,provident_fund=:6,other_deductions=:7,total_deductions=:8,net_pay=:9 WHERE payslip_id=:10',
      [basic_salary,total_allowances||0,overtime_pay||0,gross_pay,income_tax||0,provident_fund||0,other_deductions||0,total_deductions,net_pay,req.params.id]);
    res.json({success:true});
  } catch(e){ res.status(500).json({error:e.message}); }
});
router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM payslips WHERE payslip_id=:1',[req.params.id]);
    res.json({success:true});
  } catch(e){ res.status(500).json({error:e.message}); }
});
module.exports = router;