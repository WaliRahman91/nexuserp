const router = require('express').Router();
const db = require('../db');
const { deleteOrder } = require('../Helper');
const { getNextId, generateCode } = require('../autoIdHelper');
const oracledb = db.oracledb;

router.get('/', async (req, res) => {
  try {
    const r = await db.query(`SELECT a.*, c.category_name FROM assets a JOIN asset_categories c ON a.category_id=c.category_id ORDER BY a.asset_id`);
    res.json(r.rows);
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.post('/', async (req, res) => {
  const {category_id,asset_name,serial_number,purchase_date,purchase_cost,condition,location} = req.body;
  try {
    const { code } = await generateCode('assets');
    const newId = await getNextId('seq_assets');
    await db.query(
      `INSERT INTO assets(asset_id,category_id,asset_tag,asset_name,serial_number,purchase_date,purchase_cost,condition,location)
       VALUES(:1,:2,:3,:4,:5,TO_DATE(:6,'YYYY-MM-DD'),:7,:8,:9)`,
      [newId, category_id ? Number(category_id) : null, code, asset_name, serial_number||null, purchase_date||null, purchase_cost ? Number(purchase_cost) : null, condition||'GOOD', location||null]
    );
    res.json({success:true, id: newId, asset_tag: code});
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.put('/:id', async (req, res) => {
  const {asset_name,serial_number,purchase_date,purchase_cost,condition,status,location} = req.body;
  try {
    await db.query(
      `UPDATE assets SET asset_name=:1,serial_number=:2,purchase_date=TO_DATE(:3,'YYYY-MM-DD'),purchase_cost=:4,condition=:5,status=:6,location=:7 WHERE asset_id=:8`,
      [asset_name,serial_number||null,purchase_date||null,purchase_cost ? Number(purchase_cost) : null,condition||'GOOD',status||'AVAILABLE',location||null,req.params.id]
    );
    res.json({success:true});
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.delete('/:id', async (req, res) => {
  try {
    await deleteOrder.assets(req.params.id);
    res.json({success:true});
  } catch(e){ res.status(500).json({error:e.message}); }
});

module.exports = router;