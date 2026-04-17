import express from "express";
import {
  addToCart,
  deleteCartItem,
  getCartByUserId,
  updateCartItem,
} from "../controllers/cartController.js";
import { requireRole, verifyToken } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/:userId", verifyToken, requireRole("buyer"), getCartByUserId);
router.post("/", verifyToken, requireRole("buyer"), addToCart);
router.put("/:id", verifyToken, requireRole("buyer"), updateCartItem);
router.delete("/:id", verifyToken, requireRole("buyer"), deleteCartItem);

export default router;
