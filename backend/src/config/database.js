const mysql = require("mysql2/promise");
require("dotenv").config();

const dbConfig = {
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "driving_license_db",
  charset: "utf8mb4",
};

let pool;

const createConnection = async () => {
  try {
    pool = mysql.createPool({
      ...dbConfig,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
    });

    console.log("Database connected successfully");
    return pool;
  } catch (error) {
    console.error("Database connection failed:", error);
    throw error;
  }
};

const getConnection = () => {
  if (!pool) {
    throw new Error("Database not initialized. Call createConnection first.");
  }
  return pool;
};

module.exports = {
  createConnection,
  getConnection,
};
