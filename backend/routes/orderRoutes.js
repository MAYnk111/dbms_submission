import express from "express";
import {
  createOrder,
  getOrderById,
  getSellerAnalytics,
  getOrdersBySellerId,
  getOrdersByUserId,
} from "../controllers/orderController.js";
import { verifyToken } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", verifyToken, createOrder);
router.get("/user/:userId", verifyToken, getOrdersByUserId);
router.get("/seller/:sellerId", verifyToken, getOrdersBySellerId);
router.get("/seller/:sellerId/analytics", verifyToken, getSellerAnalytics);
router.get("/:orderId", verifyToken, getOrderById);

export default router;
