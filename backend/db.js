const { Pool } = require("pg");
require("dotenv").config();

let poolConfig;

if (process.env.DATABASE_URL) {
    const isLocalDatabase =
        process.env.DATABASE_URL.includes("localhost") ||
        process.env.DATABASE_URL.includes("127.0.0.1");

    poolConfig = {
        connectionString: process.env.DATABASE_URL,
        ssl: isLocalDatabase ? false : { rejectUnauthorized: false }
    };
} else {
    poolConfig = {
        host: process.env.DB_HOST,
        port: process.env.DB_PORT,
        database: process.env.DB_NAME,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD
    };
}

const pool = new Pool(poolConfig);

module.exports = pool;