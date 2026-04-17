import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

export const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "ecommerce",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

const poolQuery = pool.query.bind(pool);
pool.query = async (sql, params = []) => {
  try {
    console.log(`[DB] ${sql.replace(/\s+/g, " ").trim()} params=${JSON.stringify(params)}`);
    return await poolQuery(sql, params);
  } catch (error) {
    console.error("[DB ERROR]", error.message, {
      sql: sql.replace(/\s+/g, " ").trim(),
      params,
    });
    throw error;
  }
};

const poolGetConnection = pool.getConnection.bind(pool);
pool.getConnection = async () => {
  const connection = await poolGetConnection();
  const connQuery = connection.query.bind(connection);

  connection.query = async (sql, params = []) => {
    try {
      console.log(`[DB TX] ${sql.replace(/\s+/g, " ").trim()} params=${JSON.stringify(params)}`);
      return await connQuery(sql, params);
    } catch (error) {
      console.error("[DB TX ERROR]", error.message, {
        sql: sql.replace(/\s+/g, " ").trim(),
        params,
      });
      throw error;
    }
  };

  return connection;
};
