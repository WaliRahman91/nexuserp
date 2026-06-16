// db.js
const oracledb = require('oracledb');


oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT;
oracledb.autoCommit = true;

// Log version for debugging
console.log('oracledb version:', oracledb.version);

const dbConfig = {
  user: process.env.DB_USER || 'nexus_erp',
  password: process.env.DB_PASS || 'nexus123',
  connectString: process.env.DB_CS || 'localhost:1521/XEPDB1',
  poolMin: 2,
  poolMax: 10,
  poolIncrement: 1
};

let pool;

async function init() {
  pool = await oracledb.createPool(dbConfig);
  console.log('Oracle pool created');
}

async function query(sql, binds = [], opts = {}) {
  const conn = await pool.getConnection();
  try {
    const result = await conn.execute(sql, binds, opts);
    return result;
  } finally {
    await conn.close();
  }
}

module.exports = { init, query, oracledb };