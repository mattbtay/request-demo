import sql from 'mssql';

// Both a pool and a transaction expose .request(). A repository is built over
// either: the pool for a plain call, a transaction when an orchestrator needs
// several repositories to commit or roll back together.
export type Queryable = sql.ConnectionPool | sql.Transaction;
