import { sendResponse } from "../utils/response.js";

export const notFound = (req, res) => {
  return sendResponse(res, 404, false, "Route not found");
};

export const errorHandler = (err, req, res, next) => {
  // eslint-disable-line no-unused-vars
  console.error(err);
  return sendResponse(
    res,
    err.statusCode || 500,
    false,
    err.message || "Internal server error"
  );
};
