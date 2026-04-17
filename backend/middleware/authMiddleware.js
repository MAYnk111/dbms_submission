import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import { sendResponse } from "../utils/response.js";

dotenv.config();

export const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return sendResponse(res, 401, false, "Unauthorized: Token missing");
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    return next();
  } catch (error) {
    return sendResponse(res, 401, false, "Unauthorized: Invalid token");
  }
};

export const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return sendResponse(res, 403, false, "Forbidden: Insufficient permissions");
    }

    return next();
  };
};
