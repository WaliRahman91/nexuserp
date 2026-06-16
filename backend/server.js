const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();
app.use(cors({ origin: '*', credentials: true }));
app.use(express.json());

// Route imports
app.use('/api/departments',   require('./routes/departments'));
app.use('/api/job-positions', require('./routes/jobPositions'));
app.use('/api/employees',     require('./routes/employees'));
app.use('/api/documents',     require('./routes/documents'));
app.use('/api/roles',         require('./routes/roles'));
app.use('/api/permissions',   require('./routes/permissions'));
app.use('/api/role-permissions', require('./routes/rolePermissions'));
app.use('/api/user-accounts', require('./routes/userAccounts'));
app.use('/api/user-roles',    require('./routes/userRoles'));
app.use('/api/shifts',        require('./routes/shifts'));
app.use('/api/attendance',    require('./routes/attendance'));
app.use('/api/leave-types',   require('./routes/leaveTypes'));
app.use('/api/leave-balances',require('./routes/leaveBalances'));
app.use('/api/leave-requests',require('./routes/leaveRequests'));
app.use('/api/salary',        require('./routes/salary'));
app.use('/api/payroll-runs',  require('./routes/payrollRuns'));
app.use('/api/payslips',      require('./routes/payslips'));
app.use('/api/asset-categories', require('./routes/assetCategories'));
app.use('/api/assets',        require('./routes/assets'));
app.use('/api/asset-assignments', require('./routes/assetAssignments'));

// Health check
app.get('/api/health', (_, res) => res.json({ status: 'ok' }));

const PORT = process.env.PORT || 3000;

db.init()
  .then(() => app.listen(PORT, () => console.log(`ERP API running on http://localhost:${PORT}`)))
  .catch(err => { console.error('DB init failed:', err); process.exit(1); });