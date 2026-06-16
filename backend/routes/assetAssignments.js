const router = require('express').Router();
const db = require('../db');
const oracledb = db.oracledb;
const { deleteOrder } = require('../helper');
const { getNextId } = require('../autoIdHelper');

router.get('/', async (req, res) => {
  try {
    const r = await db.query(`SELECT aa.*, a.asset_name, a.asset_tag,
      e.first_name||' '||e.last_name AS emp_name,
      ab.first_name||' '||ab.last_name AS assigned_by_name
      FROM asset_assignments aa JOIN assets a ON aa.asset_id=a.asset_id
      JOIN employees e ON aa.employee_id=e.employee_id
      JOIN employees ab ON aa.assigned_by=ab.employee_id
      ORDER BY aa.assignment_id DESC`);
    res.json(r.rows);
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.post('/', async (req, res) => {
  const {asset_id,employee_id,assigned_by,assigned_date,expected_return,condition_out,notes} = req.body;
  try {
    const newId = await getNextId('seq_asset_assignments');
    await db.query(
      `INSERT INTO asset_assignments(assignment_id,asset_id,employee_id,assigned_by,assigned_date,expected_return,condition_out,notes,status)
       VALUES(:1,:2,:3,:4,TO_DATE(:5,'YYYY-MM-DD'),TO_DATE(:6,'YYYY-MM-DD'),:7,:8,'ACTIVE')`,
      [newId, asset_id ? Number(asset_id) : null, employee_id ? Number(employee_id) : null, assigned_by ? Number(assigned_by) : null, assigned_date, expected_return||null, condition_out||'GOOD', notes||null]
    );
    await db.query('UPDATE assets SET status=\'ASSIGNED\' WHERE asset_id=:1',[asset_id ? Number(asset_id) : null]);
    res.json({success:true, id: newId});
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.put('/:id/return', async (req, res) => {
  const {return_date, condition_in, notes} = req.body;
  try {
    const r = await db.query('SELECT asset_id FROM asset_assignments WHERE assignment_id=:1',[req.params.id]);
    await db.query(
      `UPDATE asset_assignments SET return_date=TO_DATE(:1,'YYYY-MM-DD'),condition_in=:2,notes=:3,status='RETURNED' WHERE assignment_id=:4`,
      [return_date, condition_in||'GOOD', notes||null, req.params.id]
    );
    if(r.rows.length) await db.query('UPDATE assets SET status=\'AVAILABLE\' WHERE asset_id=:1',[r.rows[0].ASSET_ID]);
    res.json({success:true});
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.delete('/:id', async (req, res) => {
  try {
    await deleteOrder.assetAssignments(req.params.id);
    res.json({success:true});
  } catch(e){ res.status(500).json({error:e.message}); }
});

module.exports = router;