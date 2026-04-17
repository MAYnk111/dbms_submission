import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import { pool } from "../config/db.js";
import { sendResponse } from "../utils/response.js";

dotenv.config();

const buildAuthPayload = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
});

export const register = async (req, res, next) => {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    const role = String(req.body.role || "").trim().toLowerCase();

    if (!name || !email || !password || !role) {
      return sendResponse(res, 400, false, "All fields are required");
    }

    if (!["buyer", "seller"].includes(role)) {
      return sendResponse(res, 400, false, "Role must be buyer or seller");
    }

    const [existingRows] = await pool.query("SELECT id FROM users WHERE email = ?", [email]);
    if (existingRows.length > 0) {
      return sendResponse(res, 409, false, "Email already registered");
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const [result] = await pool.query(
      "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
      [name, email, hashedPassword, role]
    );

    const user = {
      id: result.insertId,
      name,
      email,
      role,
    };

    const token = jwt.sign(buildAuthPayload(user), process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || "7d",
    });

    return sendResponse(res, 201, true, "User registered successfully", {
      user,
      token,
    });
  } catch (error) {
    return next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");

    if (!email || !password) {
      return sendResponse(res, 400, false, "Email and password are required");
    }

    const [rows] = await pool.query("SELECT * FROM users WHERE email = ?", [email]);
    if (rows.length === 0) {
      return sendResponse(res, 401, false, "Invalid credentials");
    }

    const user = rows[0];
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return sendResponse(res, 401, false, "Invalid credentials");
    }

    const authUser = buildAuthPayload(user);
    const token = jwt.sign(authUser, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || "7d",
    });

    return sendResponse(res, 200, true, "Login successful", {
      user: authUser,
      token,
    });
  } catch (error) {
    return next(error);
  }
};
