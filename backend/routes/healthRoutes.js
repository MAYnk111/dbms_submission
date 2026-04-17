import express from "express";
import { pool } from "../config/db.js";
import { sendResponse } from "../utils/response.js";

const router = express.Router();

router.get("/", async (req, res, next) => {
  try {
    const [rows] = await pool.query("SELECT 1 AS ok");
    return sendResponse(res, 200, true, "Backend healthy", {
      db: rows[0].ok === 1 ? "connected" : "disconnected",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    return next(error);
  }
});

export default router;
