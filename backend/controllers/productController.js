import { pool } from "../config/db.js";
import { sendResponse, toINR } from "../utils/response.js";

const allowedStatuses = ["draft", "published", "out_of_stock"];

const resolveProductStatus = (stock, requestedStatus) => {
  const normalizedStatus = String(requestedStatus || "").toLowerCase();

  if (stock <= 0) {
    return "out_of_stock";
  }

  if (allowedStatuses.includes(normalizedStatus)) {
    return normalizedStatus;
  }

  return "published";
};

const mapProduct = (product) => ({
  ...product,
  price_details: toINR(product.price),
});

export const getProducts = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT p.*, u.name AS seller_name
       FROM products p
       JOIN users u ON p.seller_id = u.id
       ORDER BY p.created_at DESC`
    );

    return sendResponse(res, 200, true, "Products fetched successfully", rows.map(mapProduct));
  } catch (error) {
    return next(error);
  }
};

export const getProductById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [rows] = await pool.query(
      `SELECT p.*, u.name AS seller_name
       FROM products p
       JOIN users u ON p.seller_id = u.id
       WHERE p.id = ?`,
      [id]
    );

    if (rows.length === 0) {
      return sendResponse(res, 404, false, "Product not found");
    }

    return sendResponse(res, 200, true, "Product fetched successfully", mapProduct(rows[0]));
  } catch (error) {
    return next(error);
  }
};

export const createProduct = async (req, res, next) => {
  try {
    const { name, description, price, image, stock } = req.body;
    const requestedStatus = req.body.status;
    const sellerId = Number(req.body.seller_id ?? req.body.sellerId ?? req.user.id);

    if (!name || !description || price === undefined || stock === undefined) {
      return sendResponse(res, 400, false, "Name, description, price, and stock are required");
    }

    if (Number(price) <= 0 || Number(stock) < 0) {
      return sendResponse(res, 400, false, "Invalid price or stock value");
    }

    if (sellerId !== req.user.id) {
      return sendResponse(res, 403, false, "Forbidden: Cannot create product for another seller");
    }

    const normalizedStock = Number(stock);
    const status = resolveProductStatus(normalizedStock, requestedStatus);

    const [result] = await pool.query(
      `INSERT INTO products (name, description, price, image, stock, status, seller_id)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [name, description, Number(price), image || null, normalizedStock, status, sellerId]
    );

    const [rows] = await pool.query("SELECT * FROM products WHERE id = ?", [result.insertId]);

    return sendResponse(res, 201, true, "Product created successfully", mapProduct(rows[0]));
  } catch (error) {
    return next(error);
  }
};

export const updateProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, description, price, image, stock } = req.body;
    const requestedStatus = req.body.status;

    const [existing] = await pool.query("SELECT * FROM products WHERE id = ?", [id]);
    if (existing.length === 0) {
      return sendResponse(res, 404, false, "Product not found");
    }

    const product = existing[0];
    if (product.seller_id !== req.user.id) {
      return sendResponse(res, 403, false, "Forbidden: You can update only your products");
    }

    const updatedName = name ?? product.name;
    const updatedDescription = description ?? product.description;
    const updatedPrice = price ?? product.price;
    const updatedImage = image ?? product.image;
    const updatedStock = stock ?? product.stock;
    const updatedStatus = resolveProductStatus(Number(updatedStock), requestedStatus ?? product.status);

    if (Number(updatedPrice) <= 0 || Number(updatedStock) < 0) {
      return sendResponse(res, 400, false, "Invalid price or stock value");
    }

    await pool.query(
      `UPDATE products
       SET name = ?, description = ?, price = ?, image = ?, stock = ?, status = ?
       WHERE id = ?`,
      [
        updatedName,
        updatedDescription,
        Number(updatedPrice),
        updatedImage,
        Number(updatedStock),
        updatedStatus,
        id,
      ]
    );

    const [rows] = await pool.query("SELECT * FROM products WHERE id = ?", [id]);

    return sendResponse(res, 200, true, "Product updated successfully", mapProduct(rows[0]));
  } catch (error) {
    return next(error);
  }
};

export const deleteProduct = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [existing] = await pool.query("SELECT * FROM products WHERE id = ?", [id]);
    if (existing.length === 0) {
      return sendResponse(res, 404, false, "Product not found");
    }

    const product = existing[0];
    if (product.seller_id !== req.user.id) {
      return sendResponse(res, 403, false, "Forbidden: You can delete only your products");
    }

    await pool.query("DELETE FROM products WHERE id = ?", [id]);

    return sendResponse(res, 200, true, "Product deleted successfully", { id: Number(id) });
  } catch (error) {
    return next(error);
  }
};
