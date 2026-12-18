import { Pool } from 'pg';

const connection_url = process.env.db_url;

if (!connection_url) {
    throw new Error("Database URL are not defined");
}

const pool = globalThis.postgresPool || new Pool({ connectionString: connection_url, });

if (process.env.NODE_ENV !== 'production') {
    globalThis.postgresPool = pool;
}

export default pool;