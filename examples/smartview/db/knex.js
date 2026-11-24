/**File: db/knex.js
 * Knex connection to PostgreSQL. Settings come from environment variables
 * (ConfigMap and Secret on Kubernetes).
 */
import knex from 'knex';

const db = knex({
  client: 'pg',
  connection: {
    host: process.env.PG_HOST || 'localhost',
    port: Number(process.env.PG_PORT || 5432),
    database: process.env.PG_DATABASE || 'smartview',
    user: process.env.PG_USER || 'smartview',
    password: process.env.PG_PASSWORD,
  },
  migrations: { directory: './db/migrations' },
  seeds: { directory: './db/seeds' },
});

export default db;
