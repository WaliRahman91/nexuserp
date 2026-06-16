const router = require('express').Router();
const db = require('../db');
const { deleteOrder } = require('../helper');
const { getNextId } = require('../autoIdHelper');
const oracledb = db.oracledb;
router.get('/', async (req, res) => {
  try {
    const {employee_id, fiscal_year} = req.query;
    let sql = `SELECT lb.*, e.first_name||' '||e.last_name AS emp_name, lt.type_name
               FROM leave_balances lb
               JOIN employees e ON lb.employee_id=e.employee_id
               JOIN leave_types lt ON lb.leave_type_id=lt.leave_type_id WHERE 1=1`;
    const binds = []; let i = 1;
    if(employee_id){ sql+=` AND lb.employee_id=:${i++}`; binds.push(employee_id ? Number(employee_id) : null); }
    if(fiscal_year){ sql+=` AND lb.fiscal_year=:${i++}`; binds.push(fiscal_year ? Number(fiscal_year) : null); }
    sql+=' ORDER BY lb.balance_id';
    const r = await db.query(sql, binds);
    res.json(r.rows);
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.post('/', async (req, res) => {
  const {employee_id,leave_type_id,fiscal_year,entitled_days,used_days,pending_days} = req.body;
  try {
    const newId = await getNextId('seq_leave_balances');
    await db.query(
      `INSERT INTO leave_balances(balance_id,employee_id,leave_type_id,fiscal_year,entitled_days,used_days,pending_days)
       VALUES(:1,:2,:3,:4,:5,:6,:7)`,
      [newId, employee_id ? Number(employee_id) : null, leave_type_id ? Number(leave_type_id) : null, fiscal_year ? Number(fiscal_year) : null, entitled_days ? Number(entitled_days) : null, used_days ? Number(used_days) : 0, pending_days ? Number(pending_days) : 0]
    );
    res.json({success:true, id: newId});
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.put('/:id', async (req, res) => {
  const {entitled_days,used_days,pending_days} = req.body;
  try {
    await db.query(
      `UPDATE leave_balances SET entitled_days=:1,used_days=:2,pending_days=:3 WHERE balance_id=:4`,
      [entitled_days ? Number(entitled_days) : null, used_days ? Number(used_days) : null, pending_days ? Number(pending_days) : null, req.params.id]
    );
    res.json({success:true});
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.delete('/:id', async (req, res) => {
  try {
    await deleteOrder.leaveBalances(req.params.id);
    res.json({success:true});
  } catch(e){ res.status(500).json({error:e.message}); }
});

module.exports = router;