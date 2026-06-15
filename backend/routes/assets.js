const router = require('express').Router();
const db = require('../db');

router.get('/', async (req, res) => {
  try {
    const r = await db.query(`SELECT a.*, c.category_name FROM assets a JOIN asset_categories c ON a.category_id=c.category_id ORDER BY a.asset_id`);
    res.json(r.rows);
  } catch(e){ res.status(500).json({error:e.message}); }
});
router.post('/', async (req, res) => {
  const {category_id,asset_tag,asset_name,serial_number,purchase_date,purchase_cost,condition,location} = req.body;
  try {
    await db.query(`INSERT INTO assets(category_id,asset_tag,asset_name,serial_number,purchase_date,purchase_cost,condition,location)
      VALUES(:1,:2,:3,:4,TO_DATE(:5,'YYYY-MM-DD'),:6,:7,:8)`,
      [category_id,asset_tag,asset_name,serial_number||null,purchase_date||null,purchase_cost||null,condition||'GOOD',location||null]);
    res.json({success:true});
  } catch(e){ res.status(500).json({error:e.message}); }
});
router.put('/:id', async (req, res) => {
  const {asset_tag,asset_name,serial_number,purchase_date,purchase_cost,condition,status,location} = req.body;
  try {
    await db.query(`UPDATE assets SET asset_tag=:1,asset_name=:2,serial_number=:3,purchase_date=TO_DATE(:4,'YYYY-MM-DD'),purchase_cost=:5,condition=:6,status=:7,location=:8 WHERE asset_id=:9`,
      [asset_tag,asset_name,serial_number||null,purchase_date||null,purchase_cost||null,condition||'GOOD',status||'AVAILABLE',location||null,req.params.id]);
    res.json({success:true});
  } catch(e){ res.status(500).json({error:e.message}); }
});
router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM assets WHERE asset_id=:1',[req.params.id]);
    res.json({success:true});
  } catch(e){ res.status(500).json({error:e.message}); }
});
module.exports = router;