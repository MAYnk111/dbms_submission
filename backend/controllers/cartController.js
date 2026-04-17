import { pool } from "../config/db.js";
import { sendResponse, toINR } from "../utils/response.js";

const mapCartRow = (row) => ({
  ...row,
  price_details: toINR(row.price),
  line_total: toINR(Number(row.price) * Number(row.quantity)),
});

const validateCartOwnership = (req, userId) => {
  return req.user.role === "buyer" && req.user.id === Number(userId);
};

export const getCartByUserId = async (req, res, next) => {
  try {
    const { userId } = req.params;

    if (!validateCartOwnership(req, userId)) {
      return sendResponse(res, 403, false, "Forbidden: Cannot access another user's cart");
    }

    const [rows] = await pool.query(
      `SELECT c.id, c.user_id, c.product_id, c.quantity,
              p.name, p.price, p.image, p.stock, p.seller_id
       FROM cart c
       JOIN products p ON c.product_id = p.id
       WHERE c.user_id = ?
       ORDER BY c.id DESC`,
      [userId]
    );

    const items = rows.map(mapCartRow);
    const total = items.reduce((sum, item) => sum + item.line_total.amount, 0);

    return sendResponse(res, 200, true, "Cart fetched successfully", {
      items,
      total: toINR(total),
    });
  } catch (error) {
    return next(error);
  }
};

export const addToCart = async (req, res, next) => {
  try {
    const userId = Number(req.body.user_id ?? req.body.userId ?? req.user.id);
    const productId = Number(req.body.product_id ?? req.body.productId);
    const quantity = req.body.quantity;

    if (!userId || !productId) {
      return sendResponse(res, 400, false, "user_id and product_id are required");
    }

    if (!validateCartOwnership(req, userId)) {
      return sendResponse(res, 403, false, "Forbidden: Cannot add to another user's cart");
    }

    const qty = Number(quantity || 1);
    if (qty <= 0) {
      return sendResponse(res, 400, false, "Quantity must be greater than zero");
    }

    const [products] = await pool.query("SELECT id, stock FROM products WHERE id = ?", [productId]);
    if (products.length === 0) {
      return sendResponse(res, 404, false, "Product not found");
    }

    const product = products[0];
    if (product.stock < qty) {
      return sendResponse(res, 400, false, "Insufficient stock for requested quantity");
    }

    const [existing] = await pool.query(
      "SELECT id, quantity FROM cart WHERE user_id = ? AND product_id = ?",
      [userId, productId]
    );

    if (existing.length > 0) {
      const newQty = existing[0].quantity + qty;
      if (product.stock < newQty) {
        return sendResponse(res, 400, false, "Insufficient stock for updated quantity");
      }

      await pool.query("UPDATE cart SET quantity = ? WHERE id = ?", [newQty, existing[0].id]);
      return sendResponse(res, 200, true, "Cart quantity updated successfully", {
        id: existing[0].id,
        user_id: userId,
        product_id: productId,
        quantity: newQty,
      });
    }

    const [result] = await pool.query(
      "INSERT INTO cart (user_id, product_id, quantity) VALUES (?, ?, ?)",
      [userId, productId, qty]
    );

    return sendResponse(res, 201, true, "Item added to cart", {
      id: result.insertId,
      user_id: userId,
      product_id: productId,
      quantity: qty,
    });
  } catch (error) {
    return next(error);
  }
};

export const updateCartItem = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { quantity } = req.body;

    const qty = Number(quantity);
    if (!qty || qty <= 0) {
      return sendResponse(res, 400, false, "Quantity must be greater than zero");
    }

    const [rows] = await pool.query("SELECT * FROM cart WHERE id = ?", [id]);
    if (rows.length === 0) {
      return sendResponse(res, 404, false, "Cart item not found");
    }

    const cartItem = rows[0];
    if (!validateCartOwnership(req, cartItem.user_id)) {
      return sendResponse(res, 403, false, "Forbidden: Cannot update another user's cart");
    }

    const [products] = await pool.query("SELECT stock FROM products WHERE id = ?", [cartItem.product_id]);
    if (products.length === 0) {
      return sendResponse(res, 404, false, "Product not found");
    }

    if (products[0].stock < qty) {
      return sendResponse(res, 400, false, "Insufficient stock for requested quantity");
    }

    await pool.query("UPDATE cart SET quantity = ? WHERE id = ?", [qty, id]);

    return sendResponse(res, 200, true, "Cart item updated successfully", {
      ...cartItem,
      quantity: qty,
    });
  } catch (error) {
    return next(error);
  }
};

export const deleteCartItem = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [rows] = await pool.query("SELECT * FROM cart WHERE id = ?", [id]);
    if (rows.length === 0) {
      return sendResponse(res, 404, false, "Cart item not found");
    }

    const cartItem = rows[0];
    if (!validateCartOwnership(req, cartItem.user_id)) {
      return sendResponse(res, 403, false, "Forbidden: Cannot delete another user's cart item");
    }

    await pool.query("DELETE FROM cart WHERE id = ?", [id]);

    return sendResponse(res, 200, true, "Cart item deleted successfully", { id: Number(id) });
  } catch (error) {
    return next(error);
  }
};
