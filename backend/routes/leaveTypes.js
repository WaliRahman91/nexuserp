const router = require('express').Router();
const db = require('../db');
const { deleteOrder } = require('../helper');
const { getNextId, generateCode } = require('../autoIdHelper');
const oracledb = db.oracledb;
router.get('/', async (_, res) => {
  try {
    const r = await db.query('SELECT * FROM leave_types ORDER BY leave_type_id');
    res.json(r.rows);
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.post('/', async (req, res) => {
  const { type_name, max_days_year, is_paid, carry_forward } = req.body;

  try {
    // Generate next ID from sequence
    const newId = await getNextId('seq_leave_types');

    // Generate unique code from ID
    const code = `LT${String(newId).padStart(3, '0')}`;

    await db.query(
      `INSERT INTO leave_types
      (
        leave_type_id,
        type_code,
        type_name,
        max_days_year,
        is_paid,
        carry_forward
      )
      VALUES
      (
        :1,
        :2,
        :3,
        :4,
        :5,
        :6
      )`,
      [
        newId,
        code,
        type_name,
        Number(max_days_year),
        is_paid !== undefined ? Number(is_paid) : 1,
        carry_forward !== undefined ? Number(carry_forward) : 0
      ]
    );

    res.json({
      success: true,
      id: newId,
      type_code: code
    });

  } catch (e) {
    console.error('LEAVE TYPE INSERT ERROR');
    console.error(e);

    res.status(500).json({
      error: e.message
    });
  }
});

router.put('/:id', async (req, res) => {
  const {type_name,max_days_year,is_paid,carry_forward} = req.body;
  try {
    await db.query(
      `UPDATE leave_types SET type_name=:1,max_days_year=:2,is_paid=:3,carry_forward=:4 WHERE leave_type_id=:5`,
      [type_name, max_days_year ? Number(max_days_year) : null, is_paid !== undefined ? Number(is_paid) : 1, carry_forward !== undefined ? Number(carry_forward) : 0, req.params.id]
    );
    res.json({success:true});
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.delete('/:id', async (req, res) => {
  try {
    await deleteOrder.leaveTypes(req.params.id);
    res.json({success:true});
  } catch(e){ res.status(500).json({error:e.message}); }
});

module.exports = router;