import express from "express";
import {
  createProduct,
  deleteProduct,
  getProductById,
  getProducts,
  updateProduct,
} from "../controllers/productController.js";
import { requireRole, verifyToken } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", getProducts);
router.get("/:id", getProductById);
router.post("/", verifyToken, requireRole("seller"), createProduct);
router.put("/:id", verifyToken, requireRole("seller"), updateProduct);
router.delete("/:id", verifyToken, requireRole("seller"), deleteProduct);

export default router;
