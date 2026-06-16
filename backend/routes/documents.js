const router = require('express').Router();
const db = require('../db');
const { deleteOrder } = require('../helper');
const { getNextId } = require('../autoIdHelper');
const oracledb = db.oracledb;
router.get('/', async (req, res) => {
  try {
    const emp = req.query.employee_id;
    let sql = `SELECT d.*, e.first_name||' '||e.last_name AS emp_name FROM employee_documents d JOIN employees e ON d.employee_id=e.employee_id`;
    const binds = [];
    if(emp){ sql += ' WHERE d.employee_id=:1'; binds.push(emp); }
    sql += ' ORDER BY d.doc_id';
    const r = await db.query(sql, binds);
    res.json(r.rows);
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.post('/', async (req, res) => {
  const {employee_id,doc_type,doc_number,issue_date,expiry_date,file_url} = req.body;
  try {
    const newId = await getNextId('seq_employee_documents');
    await db.query(
      `INSERT INTO employee_documents(doc_id,employee_id,doc_type,doc_number,issue_date,expiry_date,file_url)
       VALUES(:1,:2,:3,:4,TO_DATE(:5,'YYYY-MM-DD'),TO_DATE(:6,'YYYY-MM-DD'),:7)`,
      [newId, employee_id ? Number(employee_id) : null, doc_type, doc_number||null, issue_date||null, expiry_date||null, file_url||null]
    );
    res.json({success:true, id: newId});
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.put('/:id', async (req, res) => {
  const {doc_type,doc_number,issue_date,expiry_date,file_url} = req.body;
  try {
    await db.query(
      `UPDATE employee_documents SET doc_type=:1,doc_number=:2,issue_date=TO_DATE(:3,'YYYY-MM-DD'),expiry_date=TO_DATE(:4,'YYYY-MM-DD'),file_url=:5 WHERE doc_id=:6`,
      [doc_type,doc_number||null,issue_date||null,expiry_date||null,file_url||null,req.params.id]
    );
    res.json({success:true});
  } catch(e){ res.status(500).json({error:e.message}); }
});

router.delete('/:id', async (req, res) => {
  try {
    await deleteOrder.documents(req.params.id);
    res.json({success:true});
  } catch(e){ res.status(500).json({error:e.message}); }
});

module.exports = router;