const router = require('express').Router();
const db = require('../db');

router.get('/', async (req, res) => {
  try {
    const r = await db.query('SELECT * FROM asset_categories ORDER BY category_id');
    res.json(r.rows);
  } catch(e){ res.status(500).json({error:e.message}); }
});
router.post('/', async (req, res) => {
  const {category_name,depreciation_rate} = req.body;
  try {
    await db.query('INSERT INTO asset_categories(category_name,depreciation_rate) VALUES(:1,:2)',[category_name,depreciation_rate||0]);
    res.json({success:true});
  } catch(e){ res.status(500).json({error:e.message}); }
});
router.put('/:id', async (req, res) => {
  const {category_name,depreciation_rate} = req.body;
  try {
    await db.query('UPDATE asset_categories SET category_name=:1,depreciation_rate=:2 WHERE category_id=:3',[category_name,depreciation_rate||0,req.params.id]);
    res.json({success:true});
  } catch(e){ res.status(500).json({error:e.message}); }
});
router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM asset_categories WHERE category_id=:1',[req.params.id]);
    res.json({success:true});
  } catch(e){ res.status(500).json({error:e.message}); }
});
module.exports = router;