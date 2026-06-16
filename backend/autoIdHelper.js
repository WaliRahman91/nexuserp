// autoIdHelper.js - Auto-generates IDs and codes for all tables
const db = require('./db');

// ID generators for each table
const idGenerators = {
  employees: async () => {
    const r = await db.query(`SELECT MAX(TO_NUMBER(SUBSTR(emp_code, 4))) as max_num FROM employees WHERE emp_code LIKE 'EMP%'`);
    const nextNum = (r.rows[0].MAX_NUM || 0) + 1;
    return { id: null, code: `EMP${String(nextNum).padStart(3, '0')}` };
  },
  departments: async () => {
    const r = await db.query(`SELECT MAX(TO_NUMBER(SUBSTR(dept_code, 5))) as max_num FROM departments WHERE dept_code LIKE 'DEPT%'`);
    const nextNum = (r.rows[0].MAX_NUM || 0) + 1;
    return { id: null, code: `DEPT${String(nextNum).padStart(3, '0')}` };
  },
  jobPositions: async () => {
    const r = await db.query(`SELECT MAX(TO_NUMBER(SUBSTR(position_code, 4))) as max_num FROM job_positions WHERE position_code LIKE 'POS%'`);
    const nextNum = (r.rows[0].MAX_NUM || 0) + 1;
    return { id: null, code: `POS${String(nextNum).padStart(3, '0')}` };
  },
  shifts: async () => {
    const r = await db.query(`SELECT MAX(TO_NUMBER(SUBSTR(shift_name, 6))) as max_num FROM shifts WHERE shift_name LIKE 'SHIFT%'`);
    const nextNum = (r.rows[0].MAX_NUM || 0) + 1;
    return { id: null, code: `SHIFT${String(nextNum).padStart(3, '0')}` };
  },
  leaveTypes: async () => {
    const r = await db.query(`SELECT MAX(TO_NUMBER(SUBSTR(type_code, 3))) as max_num FROM leave_types WHERE type_code LIKE 'LT%'`);
    const nextNum = (r.rows[0].MAX_NUM || 0) + 1;
    return { id: null, code: `LT${String(nextNum).padStart(3, '0')}` };
  },
  assetCategories: async () => {
    const r = await db.query(`SELECT MAX(TO_NUMBER(SUBSTR(category_name, 5))) as max_num FROM asset_categories WHERE category_name LIKE 'CAT%'`);
    const nextNum = (r.rows[0].MAX_NUM || 0) + 1;
    return { id: null, code: `CAT${String(nextNum).padStart(3, '0')}` };
  },
  assets: async () => {
    const r = await db.query(`SELECT MAX(TO_NUMBER(SUBSTR(asset_tag, 4))) as max_num FROM assets WHERE asset_tag LIKE 'AST%'`);
    const nextNum = (r.rows[0].MAX_NUM || 0) + 1;
    return { id: null, code: `AST${String(nextNum).padStart(3, '0')}` };
  },
  roles: async () => {
    const r = await db.query(`SELECT MAX(TO_NUMBER(SUBSTR(role_name, 5))) as max_num FROM roles WHERE role_name LIKE 'ROLE%'`);
    const nextNum = (r.rows[0].MAX_NUM || 0) + 1;
    return { id: null, code: `ROLE${String(nextNum).padStart(3, '0')}` };
  }
};

// Get next sequence ID
async function getNextId(sequenceName) {
  const r = await db.query(`SELECT ${sequenceName}.NEXTVAL as id FROM dual`);
  return r.rows[0].ID;
}

// Generate code for a table
async function generateCode(tableName) {
  if (idGenerators[tableName]) {
    return await idGenerators[tableName]();
  }
  return { id: null, code: null };
}

module.exports = { getNextId, generateCode };
