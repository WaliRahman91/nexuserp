const router = require('express').Router();
const db = require('../db');
const { deleteOrder, getNextId } = require('../Helper');
const oracledb = db.oracledb;

router.get('/', async (req, res) => {
  try {
    const {employee_id, from_date, to_date} = req.query;
    let sql = `SELECT a.*, e.first_name||' '||e.last_name AS emp_name, s.shift_name
               FROM attendance_records a
               JOIN employees e ON a.employee_id=e.employee_id
               LEFT JOIN shifts s ON a.shift_id=s.shift_id WHERE 1=1`;
    const binds = [];
    let i = 1;
    if(employee_id){ sql += ` AND a.employee_id=:${i++}`; binds.push(employee_id ? Number(employee_id) : null); }
    if(from_date)  { sql += ` AND a.work_date>=TO_DATE(:${i++},'YYYY-MM-DD')`; binds.push(from_date); }
    if(to_date)    { sql += ` AND a.work_date<=TO_DATE(:${i++},'YYYY-MM-DD')`; binds.push(to_date); }
    sql += ' ORDER BY a.work_date DESC, e.last_name';
    const r = await db.query(sql, binds);
    res.json(r.rows);
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.post('/checkin', async (req, res) => {
const {employee_id, shift_id, source} = req.body;

const empId = employee_id ? Number(employee_id) : null;

if (!empId || isNaN(empId)) {
  return res.status(400).json({error: 'Valid Employee ID is required'});
}
  
  // Debug log
  console.log('Check-in received:', { employee_id, shift_id, source });
  
  try {
    // Check if employee_id is valid
    if (!employee_id) {
      return res.status(400).json({error: 'Employee ID is required'});
    }
    
    const empId = Number(employee_id);
    console.log('Converted employee_id:', empId);
    
    // Check if already checked in today
    const existing = await db.query(
      `SELECT record_id, check_in, check_out FROM attendance_records
       WHERE employee_id=:1 AND work_date=TRUNC(SYSDATE)`,
      [empId]  // Use converted number
    );
    
    if (
  existing.rows.length > 0 &&
  existing.rows[0].CHECK_IN !== null
) {
      return res.status(400).json({error:'Already checked in today'});
    }
    
    if(existing.rows.length) {
      await db.query(
        `UPDATE attendance_records SET check_in=SYSTIMESTAMP,status='PRESENT',shift_id=:1,source=:2
         WHERE employee_id=:3 AND work_date=TRUNC(SYSDATE)`,
        [shift_id ? Number(shift_id) : null, source || 'MANUAL', empId]
      );
      return res.json({success:true, message:'Checked in'});
    }
    
    const r = await db.query(
      `INSERT INTO attendance_records(employee_id,shift_id,work_date,check_in,status,source)
       VALUES(:1,:2,TRUNC(SYSDATE),SYSTIMESTAMP,'PRESENT',:3)
       RETURNING record_id INTO :4`,
      [empId, shift_id ? Number(shift_id) : null, source || 'MANUAL', {dir: oracledb.BIND_OUT, type: oracledb.DB_TYPE_NUMBER}]
    );
    res.json({success:true, id: r.outBinds[0][0], message:'Checked in successfully'});
  } catch(e){ 
    console.error('Check-in error:', e.message);
    res.status(500).json({error:e.message}); 
  }
});
// CHECK-OUT
router.post('/checkout', async (req, res) => {
  const {employee_id} = req.body;
  try {
    const existing = await db.query(
      `SELECT record_id, check_in, check_out FROM attendance_records
       WHERE employee_id=:1 AND work_date=TRUNC(SYSDATE)`,
      [employee_id ? Number(employee_id) : null]
    );
    if(!existing.rows.length || !existing.rows[0].CHECK_IN) {
      return res.status(400).json({error:'No check-in found for today'});
    }
    if(existing.rows[0].CHECK_OUT) {
      return res.status(400).json({error:'Already checked out today'});
    }
    await db.query(
      `UPDATE attendance_records SET check_out=SYSTIMESTAMP WHERE employee_id=:1 AND work_date=TRUNC(SYSDATE)`,
      [employee_id ? Number(employee_id) : null]
    );
    // Fetch worked minutes
    const upd = await db.query(
      `SELECT worked_mins FROM attendance_records WHERE employee_id=:1 AND work_date=TRUNC(SYSDATE)`,
      [employee_id ? Number(employee_id) : null]
    );
    const mins = upd.rows[0].WORKED_MINS;
    res.json({success:true, worked_minutes: mins, message:`Checked out. Worked ${mins} minutes`});
  } catch(e){ res.status(500).json({error:e.message}); }
});

// Summary: absent employees today
router.get('/absent-today', async (_, res) => {
  try {
    const r = await db.query(
      `SELECT e.employee_id, e.first_name||' '||e.last_name AS emp_name, e.emp_code
       FROM employees e
       WHERE e.status='ACTIVE'
       AND e.employee_id NOT IN (
         SELECT employee_id FROM attendance_records WHERE work_date=TRUNC(SYSDATE)
       ) ORDER BY e.last_name`
    );
    res.json(r.rows);
  } catch(e){ res.status(500).json({error:e.message}); }
});

// Monthly summary per employee
router.get('/monthly-summary', async (req, res) => {
  const {year, month} = req.query;
  try {
    const r = await db.query(
      `SELECT e.employee_id, e.first_name||' '||e.last_name AS emp_name,
              COUNT(CASE WHEN a.status='PRESENT' THEN 1 END) AS present_days,
              COUNT(CASE WHEN a.status='ABSENT'  THEN 1 END) AS absent_days,
              COUNT(CASE WHEN a.status='HALF_DAY' THEN 1 END) AS half_days,
              COUNT(CASE WHEN a.status='LEAVE'   THEN 1 END) AS leave_days,
              COUNT(CASE WHEN a.status='WFH'     THEN 1 END) AS wfh_days,
              ROUND(AVG(a.worked_mins)) AS avg_worked_mins
       FROM employees e
       LEFT JOIN attendance_records a ON e.employee_id=a.employee_id
         AND EXTRACT(YEAR FROM a.work_date)=:1
         AND EXTRACT(MONTH FROM a.work_date)=:2
       WHERE e.status='ACTIVE'
       GROUP BY e.employee_id, e.first_name, e.last_name
       ORDER BY e.last_name`,
      [year || new Date().getFullYear(), month || new Date().getMonth()+1]
    );
    res.json(r.rows);
  } catch(e){ res.status(500).json({error:e.message}); }
});

// Manual attendance record insert/update
router.post('/', async (req, res) => {
  const {employee_id,shift_id,work_date,check_in,check_out,status,source,notes} = req.body;
  try {
    const r = await db.query(
      `INSERT INTO attendance_records(employee_id,shift_id,work_date,check_in,check_out,status,source,notes)
       VALUES(:1,:2,TO_DATE(:3,'YYYY-MM-DD'),
         TO_TIMESTAMP(:4,'YYYY-MM-DD HH24:MI'),TO_TIMESTAMP(:5,'YYYY-MM-DD HH24:MI'),:6,:7,:8)
       RETURNING record_id INTO :9`,
      [employee_id ? Number(employee_id) : null,shift_id ? Number(shift_id) : null,work_date,check_in||null,check_out||null,
       status||'PRESENT',source || 'MANUAL',notes||null,{dir: oracledb.BIND_OUT, type: oracledb.DB_TYPE_NUMBER} ]
    );
    res.json({success:true, id: r.outBinds[0][0]});
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.put('/:id', async (req, res) => {
  const {shift_id,check_in,check_out,status,notes} = req.body;
  try {
    await db.query(
      `UPDATE attendance_records SET shift_id=:1,
        check_in=TO_TIMESTAMP(:2,'YYYY-MM-DD HH24:MI'),
        check_out=TO_TIMESTAMP(:3,'YYYY-MM-DD HH24:MI'),
        status=:4, notes=:5 WHERE record_id=:6`,
      [shift_id ? Number(shift_id) : null, check_in||null, check_out||null, status, notes||null, req.params.id]
    );
    res.json({success:true});
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM attendance_records WHERE record_id=:1',[req.params.id]);
    res.json({success:true});
  } catch(e){ res.status(500).json({error:e.message}); }
});

module.exports = router;