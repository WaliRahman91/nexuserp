const router = require('express').Router();
const db = require('../db');
const { deleteOrder, getNextId } = require('../Helper');
const oracledb = db.oracledb;

router.get('/', async (req, res) => {
  try {
    const {employee_id, status} = req.query;
    let sql = `SELECT lr.*, e.first_name||' '||e.last_name AS emp_name,
                      lt.type_name, a.first_name||' '||a.last_name AS approver_name
               FROM leave_requests lr
               JOIN employees e ON lr.employee_id=e.employee_id
               JOIN leave_types lt ON lr.leave_type_id=lt.leave_type_id
               LEFT JOIN employees a ON lr.approver_id=a.employee_id WHERE 1=1`;
    const binds = []; let i = 1;
    if(employee_id){ sql+=` AND lr.employee_id=:${i++}`; binds.push(employee_id ? Number(employee_id) : null); }
    if(status)     { sql+=` AND lr.status=:${i++}`; binds.push(status); }
    sql+=' ORDER BY lr.created_at DESC';
    const r = await db.query(sql, binds);
    res.json(r.rows);
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.post('/', async (req, res) => {
  const {employee_id,leave_type_id,start_date,end_date,total_days,reason} = req.body;
  try {
    // Check balance
    const bal = await db.query(
      `SELECT balance_days FROM leave_balances
       WHERE employee_id=:1 AND leave_type_id=:2 AND fiscal_year=EXTRACT(YEAR FROM SYSDATE)`,
      [employee_id ? Number(employee_id) : null, leave_type_id ? Number(leave_type_id) : null]
    );
    if(bal.rows.length && bal.rows[0].BALANCE_DAYS < total_days) {
      return res.status(400).json({error:`Insufficient leave balance. Available: ${bal.rows[0].BALANCE_DAYS} days`});
    }
    // Mark as pending in balance
    if(bal.rows.length) {
      await db.query(
        `UPDATE leave_balances SET pending_days=pending_days+:1
         WHERE employee_id=:2 AND leave_type_id=:3 AND fiscal_year=EXTRACT(YEAR FROM SYSDATE)`,
        [total_days ? Number(total_days) : 0, employee_id ? Number(employee_id) : null, leave_type_id ? Number(leave_type_id) : null]
      );
    }
    const r = await db.query(
      `INSERT INTO leave_requests(employee_id,leave_type_id,start_date,end_date,total_days,reason,status)
       VALUES(:1,:2,TO_DATE(:3,'YYYY-MM-DD'),TO_DATE(:4,'YYYY-MM-DD'),:5,:6,'PENDING') RETURNING request_id INTO :7`,
      [employee_id ? Number(employee_id) : null,leave_type_id ? Number(leave_type_id) : null,start_date,end_date,total_days ? Number(total_days) : null,reason||null,{dir: oracledb.BIND_OUT, type: oracledb.DB_TYPE_NUMBER}]
    );
    res.json({success:true, id: r.outBinds[0][0]});
  } catch(e){ res.status(500).json({error:e.message}); }
});

// Approve / Reject
router.put('/:id/action', async (req, res) => {
  const {action, approver_id, approver_note} = req.body;
  const validActions = ['APPROVED','REJECTED','CANCELLED'];
  if(!validActions.includes(action)) return res.status(400).json({error:'Invalid action'});
  try {
    // Get request details
    const req_r = await db.query(
      `SELECT employee_id, leave_type_id, total_days, status FROM leave_requests WHERE request_id=:1`,
      [req.params.id]
    );
    if(!req_r.rows.length) return res.status(404).json({error:'Not found'});
    const lr = req_r.rows[0];
    if(lr.STATUS !== 'PENDING') return res.status(400).json({error:'Only PENDING requests can be actioned'});

    await db.query(
      `UPDATE leave_requests SET status=:1, approver_id=:2, approved_at=SYSTIMESTAMP, approver_note=:3
       WHERE request_id=:4`,
      [action, approver_id ? Number(approver_id) : null, approver_note||null, req.params.id]
    );

    // Adjust balances
    if(action === 'APPROVED') {
      await db.query(
        `UPDATE leave_balances SET pending_days=pending_days-:1, used_days=used_days+:1
         WHERE employee_id=:2 AND leave_type_id=:3 AND fiscal_year=EXTRACT(YEAR FROM SYSDATE)`,
        [lr.TOTAL_DAYS, lr.EMPLOYEE_ID, lr.LEAVE_TYPE_ID]
      );
    } else {
      // Rejected/Cancelled — release pending
      await db.query(
        `UPDATE leave_balances SET pending_days=GREATEST(pending_days-:1, 0)
         WHERE employee_id=:2 AND leave_type_id=:3 AND fiscal_year=EXTRACT(YEAR FROM SYSDATE)`,
        [lr.TOTAL_DAYS, lr.EMPLOYEE_ID, lr.LEAVE_TYPE_ID]
      );
    }
    res.json({success:true, message:`Request ${action}`});
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM leave_requests WHERE request_id=:1',[req.params.id]);
    res.json({success:true});
  } catch(e){ res.status(500).json({error:e.message}); }
});

module.exports = router;