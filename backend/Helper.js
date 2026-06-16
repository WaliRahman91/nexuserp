// cascadeHelper.js - Centralized delete logic for all tables
const db = require('./db');
const { getNextId, generateCode } = require('./autoIdHelper');
// Delete order matters - children first, then parents
const deleteOrder = {
  employees: async (id) => {
    await db.query('DELETE FROM user_roles WHERE user_id IN (SELECT user_id FROM user_accounts WHERE employee_id=:1)', [id]);
    await db.query('DELETE FROM user_accounts WHERE employee_id=:1', [id]);
    await db.query('DELETE FROM employee_documents WHERE employee_id=:1', [id]);
    await db.query('DELETE FROM attendance_records WHERE employee_id=:1', [id]);
    await db.query('DELETE FROM leave_requests WHERE employee_id=:1', [id]);
    await db.query('DELETE FROM leave_requests WHERE approver_id=:1', [id]);
    await db.query('DELETE FROM leave_balances WHERE employee_id=:1', [id]);
    await db.query('DELETE FROM salary_structures WHERE employee_id=:1', [id]);
    await db.query('DELETE FROM payslips WHERE employee_id=:1', [id]);
    await db.query('DELETE FROM asset_assignments WHERE employee_id=:1', [id]);
    await db.query('DELETE FROM asset_assignments WHERE assigned_by=:1', [id]);
    await db.query('UPDATE departments SET manager_id=NULL WHERE manager_id=:1', [id]);
    await db.query('UPDATE employees SET manager_id=NULL WHERE manager_id=:1', [id]);
    await db.query('DELETE FROM employees WHERE employee_id=:1', [id]);
  },
  departments: async (id) => {
    await db.query('UPDATE employees SET dept_id=NULL WHERE dept_id=:1', [id]);
    await db.query('UPDATE departments SET parent_dept_id=NULL WHERE parent_dept_id=:1', [id]);
    await db.query('DELETE FROM departments WHERE dept_id=:1', [id]);
  },
  jobPositions: async (id) => {
    await db.query('UPDATE employees SET position_id=NULL WHERE position_id=:1', [id]);
    await db.query('DELETE FROM job_positions WHERE position_id=:1', [id]);
  },
  shifts: async (id) => {
    await db.query('UPDATE attendance_records SET shift_id=NULL WHERE shift_id=:1', [id]);
    await db.query('DELETE FROM shifts WHERE shift_id=:1', [id]);
  },
  leaveTypes: async (id) => {
    await db.query('DELETE FROM leave_balances WHERE leave_type_id=:1', [id]);
    await db.query('DELETE FROM leave_requests WHERE leave_type_id=:1', [id]);
    await db.query('DELETE FROM leave_types WHERE leave_type_id=:1', [id]);
  },
  assetCategories: async (id) => {
    await db.query('DELETE FROM assets WHERE category_id=:1', [id]);
    await db.query('DELETE FROM asset_categories WHERE category_id=:1', [id]);
  },
  assets: async (id) => {
    await db.query('DELETE FROM asset_assignments WHERE asset_id=:1', [id]);
    await db.query('DELETE FROM assets WHERE asset_id=:1', [id]);
  },
  roles: async (id) => {
    await db.query('DELETE FROM role_permissions WHERE role_id=:1', [id]);
    await db.query('DELETE FROM user_roles WHERE role_id=:1', [id]);
    await db.query('DELETE FROM roles WHERE role_id=:1', [id]);
  },
  permissions: async (id) => {
    await db.query('DELETE FROM role_permissions WHERE perm_id=:1', [id]);
    await db.query('DELETE FROM app_permissions WHERE perm_id=:1', [id]);
  },
  payrollRuns: async (id) => {
    await db.query('DELETE FROM payslips WHERE run_id=:1', [id]);
    await db.query('DELETE FROM payroll_runs WHERE run_id=:1', [id]);
  },
  // Simple deletes - no children
  documents: async (id) => {
    await db.query('DELETE FROM employee_documents WHERE doc_id=:1', [id]);
  },
  leaveBalances: async (id) => {
    await db.query('DELETE FROM leave_balances WHERE balance_id=:1', [id]);
  },
  leaveRequests: async (id) => {
    await db.query('DELETE FROM leave_requests WHERE request_id=:1', [id]);
  },
  salary: async (id) => {
    await db.query('DELETE FROM salary_structures WHERE structure_id=:1', [id]);
  },
  payslips: async (id) => {
    await db.query('DELETE FROM payslips WHERE payslip_id=:1', [id]);
  },
  assetAssignments: async (id) => {
    await db.query('DELETE FROM asset_assignments WHERE assignment_id=:1', [id]);
  },
  userAccounts: async (id) => {
    await db.query('DELETE FROM user_roles WHERE user_id=:1', [id]);
    await db.query('DELETE FROM user_accounts WHERE user_id=:1', [id]);
  },
  userRoles: async (userId, roleId) => {
    await db.query('DELETE FROM user_roles WHERE user_id=:1 AND role_id=:2', [userId, roleId]);
  },
  rolePermissions: async (roleId, permId) => {
    await db.query('DELETE FROM role_permissions WHERE role_id=:1 AND perm_id=:2', [roleId, permId]);
  }
};

module.exports = { deleteOrder };
