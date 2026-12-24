# Nexus ERP

An ERP web application for managing employees and company operations, built with Node.js, Express and Oracle Database.

## Features
- Departments, job positions, employees and documents
- Roles, permissions and user accounts
- Shifts, attendance and leave
- Salary, payroll runs and payslips
- Asset categories, assets and assignments

## Tech stack
Node.js, Express, Oracle Database (`oracledb`)

## Running it
You need Node.js and an Oracle database with the project's tables already created. The table scripts are not in this repository.

Set these environment variables: `DB_USER`, `DB_PASS`, `DB_CS` (for example `localhost:1521/XEPDB1`) and `JWT_SECRET`.

```bash
cd backend
npm install
npm start
```

The API runs on `http://localhost:3000` (health check: `/api/health`).
