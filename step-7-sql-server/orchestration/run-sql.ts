import sql from 'mssql';
import { createIntakeOverSql } from '../db/database.ts';

// Step 7 against a real SQL Server. Needs sql/001_tables.sql applied and
// DB_HOST, DB_USER, DB_PASSWORD, DB_NAME set. Same calls as run.ts.
const pool = await new sql.ConnectionPool({
  server: process.env.DB_HOST ?? 'localhost',
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  options: { encrypt: false, trustServerCertificate: true },
}).connect();

const { controller } = createIntakeOverSql(pool);
console.log(await controller.create({ customerName: 'Acme', projectName: 'DC expansion', createdBy: 'matt', siteName: 'Columbus DC1' }));
console.log(await controller.addSiteAssessment(99, { customerName: 'x', siteName: 'y', assessedBy: 'matt' }));
console.log(await controller.list());
await pool.close();
