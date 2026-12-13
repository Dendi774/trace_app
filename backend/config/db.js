import mysql from "mysql2/promise";
import dotenv from "dotenv";
import fs from "fs/promises";
import { fileURLToPath } from "url";
import path from "path";

// gain access to env vars
dotenv.config();

// gets the current pathname
const __dirname = path.dirname(fileURLToPath(import.meta.url));

// reusable config for the database
const baseConfig = {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    ssl: { minVersion: "TLSv1.2", rejectUnauthorized: true },
};

// pool use for sql queries
const pool = mysql.createPool({
    ...baseConfig,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
});

const initDB = async () => {
    // initializes the database and creates the tables if not exists
    const sql = await fs.readFile(path.join(__dirname, "Schema.sql"), "utf8");
    const connection = await mysql.createConnection({
        ...baseConfig,
        multipleStatements: true,
    });

    try {
        await connection.query(sql);
        console.log("Database initialized successfully.");
    } catch (error) {
        console.error("Error initializing database:", error);
        throw error;
    } finally {
        await connection.end();
    }
};

export { pool, initDB };