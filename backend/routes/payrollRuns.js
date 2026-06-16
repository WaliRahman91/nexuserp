const router = require('express').Router();
const db = require('../db');
const { deleteOrder } = require('../helper');
const { getNextId } = require('../autoIdHelper');
const oracledb = db.oracledb;
router.get('/', async (req, res) => {
  try {
    const r = await db.query(`SELECT pr.*, e.first_name||' '||e.last_name AS processed_by_name FROM payroll_runs pr LEFT JOIN employees e ON pr.processed_by=e.employee_id ORDER BY pr.pay_period DESC`);
    res.json(r.rows);
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.post('/', async (req, res) => {
  const {pay_period,run_date,processed_by,notes} = req.body;
  try {
    const newId = await getNextId('seq_payroll_runs');
    await db.query(
      `INSERT INTO payroll_runs(run_id,pay_period,run_date,status,processed_by,notes)
       VALUES(:1,:2,TO_DATE(:3,'YYYY-MM-DD'),'DRAFT',:4,:5)`,
      [newId, pay_period, run_date, processed_by ? Number(processed_by) : null, notes||null]
    );
    res.json({success:true, id: newId});
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.put('/:id', async (req, res) => {
  const {status,total_gross,total_deduct,total_net,notes} = req.body;
  try {
    await db.query(
      `UPDATE payroll_runs SET status=:1,total_gross=:2,total_deduct=:3,total_net=:4,notes=:5 WHERE run_id=:6`,
      [status, total_gross ? Number(total_gross) : null, total_deduct ? Number(total_deduct) : null, total_net ? Number(total_net) : null, notes||null, req.params.id]
    );
    res.json({success:true});
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.delete('/:id', async (req, res) => {
  try {
    await deleteOrder.payrollRuns(req.params.id);
    res.json({success:true});
  } catch(e){ res.status(500).json({error:e.message}); }
});

module.exports = router;