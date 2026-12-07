import sql from 'mssql';

// Opens the connection pool. Builds nothing else.
export function connect() {
  return sql.connect({
    server: process.env.DB_HOST ?? 'localhost',
    port: Number(process.env.DB_PORT ?? 1433),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    options: { trustServerCertificate: true },
  });
}
