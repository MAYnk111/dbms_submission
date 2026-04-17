import { pool } from "../config/db.js";
import { sendResponse, toINR } from "../utils/response.js";

const allowedPaymentMethods = ["COD", "UPI", "CARD"];

const mapOrderSummary = (order) => ({
  ...order,
  total_details: toINR(order.total_amount),
});

const mapOrderItems = async (orderId) => {
  const [items] = await pool.query(
    `SELECT oi.*, p.name, p.image, p.seller_id
     FROM order_items oi
     JOIN products p ON oi.product_id = p.id
     WHERE oi.order_id = ?`,
    [orderId]
  );

  return items.map((item) => ({
    ...item,
    price_details: toINR(item.price),
    line_total: toINR(Number(item.price) * Number(item.quantity)),
  }));
};

export const createOrder = async (req, res, next) => {
  const connection = await pool.getConnection();

  try {
    const userId = Number(req.body.user_id ?? req.body.userId ?? req.user.id);
    const paymentMethodRaw = req.body.payment_method ?? req.body.paymentMethod;
    const paymentMethod = String(paymentMethodRaw || "").toUpperCase();
    const address = String(req.body.address || "").trim();

    if (!userId || !paymentMethod || !address) {
      return sendResponse(res, 400, false, "user_id, address, and payment_method are required");
    }

    if (req.user.role !== "buyer" || req.user.id !== userId) {
      return sendResponse(res, 403, false, "Forbidden: Cannot checkout for another user");
    }

    if (!allowedPaymentMethods.includes(paymentMethod)) {
      return sendResponse(res, 400, false, "Invalid payment method");
    }

    await connection.beginTransaction();

    const [cartItems] = await connection.query(
      `SELECT c.id, c.user_id, c.product_id, c.quantity,
              p.name, p.price, p.stock, p.seller_id
       FROM cart c
       JOIN products p ON c.product_id = p.id
       WHERE c.user_id = ?
       FOR UPDATE`,
      [userId]
    );

    if (cartItems.length === 0) {
      await connection.rollback();
      return sendResponse(res, 400, false, "Cart is empty");
    }

    for (const item of cartItems) {
      if (item.stock < item.quantity) {
        await connection.rollback();
        return sendResponse(
          res,
          400,
          false,
          `Insufficient stock for product: ${item.name}`
        );
      }
    }

    const totalAmount = cartItems.reduce(
      (sum, item) => sum + Number(item.price) * Number(item.quantity),
      0
    );

    const paymentStatus = paymentMethod === "COD" ? "PENDING" : "PAID";

    const [orderResult] = await connection.query(
      `INSERT INTO orders (user_id, address, total_amount, payment_method, payment_status, status)
       VALUES (?, ?, ?, ?, ?, 'PLACED')`,
      [userId, address, totalAmount, paymentMethod, paymentStatus]
    );

    const orderId = orderResult.insertId;

    for (const item of cartItems) {
      await connection.query(
        `INSERT INTO order_items (order_id, product_id, quantity, price)
         VALUES (?, ?, ?, ?)`,
        [orderId, item.product_id, item.quantity, item.price]
      );

      await connection.query(
        "UPDATE products SET stock = stock - ? WHERE id = ?",
        [item.quantity, item.product_id]
      );
    }

    await connection.query("DELETE FROM cart WHERE user_id = ?", [userId]);

    await connection.commit();

    const [orders] = await pool.query("SELECT * FROM orders WHERE id = ?", [orderId]);
    const detailedItems = await mapOrderItems(orderId);

    return sendResponse(res, 201, true, "Order placed successfully", {
      order: mapOrderSummary(orders[0]),
      items: detailedItems,
    });
  } catch (error) {
    await connection.rollback();
    return next(error);
  } finally {
    connection.release();
  }
};

export const getOrdersByUserId = async (req, res, next) => {
  try {
    const { userId } = req.params;

    if (req.user.role !== "buyer" || req.user.id !== Number(userId)) {
      return sendResponse(res, 403, false, "Forbidden: Cannot view another user's orders");
    }

    const [orders] = await pool.query(
      "SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC",
      [userId]
    );

    const enrichedOrders = [];
    for (const order of orders) {
      enrichedOrders.push({
        ...mapOrderSummary(order),
        items: await mapOrderItems(order.id),
      });
    }

    return sendResponse(res, 200, true, "Orders fetched successfully", enrichedOrders);
  } catch (error) {
    return next(error);
  }
};

export const getOrdersBySellerId = async (req, res, next) => {
  try {
    const { sellerId } = req.params;

    if (req.user.role !== "seller" || req.user.id !== Number(sellerId)) {
      return sendResponse(res, 403, false, "Forbidden: Cannot view another seller's orders");
    }

    const [rows] = await pool.query(
      `SELECT o.id AS order_id, o.user_id, o.address, o.total_amount, o.payment_method, o.payment_status,
              o.status, o.created_at,
              oi.id AS order_item_id, oi.product_id, oi.quantity, oi.price,
              p.name AS product_name, p.image
       FROM orders o
       JOIN order_items oi ON o.id = oi.order_id
       JOIN products p ON oi.product_id = p.id
       WHERE p.seller_id = ?
       ORDER BY o.created_at DESC`,
      [sellerId]
    );

    const grouped = new Map();

    for (const row of rows) {
      if (!grouped.has(row.order_id)) {
        grouped.set(row.order_id, {
          order_id: row.order_id,
          user_id: row.user_id,
          address: row.address,
          total_details: toINR(row.total_amount),
          payment_method: row.payment_method,
          payment_status: row.payment_status,
          status: row.status,
          created_at: row.created_at,
          items: [],
        });
      }

      grouped.get(row.order_id).items.push({
        order_item_id: row.order_item_id,
        product_id: row.product_id,
        product_name: row.product_name,
        image: row.image,
        quantity: row.quantity,
        price_details: toINR(row.price),
        line_total: toINR(Number(row.price) * Number(row.quantity)),
      });
    }

    return sendResponse(
      res,
      200,
      true,
      "Seller orders fetched successfully",
      Array.from(grouped.values())
    );
  } catch (error) {
    return next(error);
  }
};

export const getSellerAnalytics = async (req, res, next) => {
  try {
    const { sellerId } = req.params;

    if (req.user.role !== "seller" || req.user.id !== Number(sellerId)) {
      return sendResponse(res, 403, false, "Forbidden: Cannot view another seller's analytics");
    }

    const [rows] = await pool.query(
      `SELECT o.id AS order_id, o.payment_status, oi.quantity, oi.price
       FROM orders o
       JOIN order_items oi ON o.id = oi.order_id
       JOIN products p ON oi.product_id = p.id
       WHERE p.seller_id = ?`,
      [sellerId]
    );

    const orderIds = new Set();
    let grossRevenue = 0;
    let paidRevenue = 0;
    let pendingRevenue = 0;

    for (const row of rows) {
      const lineTotal = Number(row.price) * Number(row.quantity);
      orderIds.add(row.order_id);
      grossRevenue += lineTotal;

      if (row.payment_status === "PAID") {
        paidRevenue += lineTotal;
      }

      if (row.payment_status === "PENDING") {
        pendingRevenue += lineTotal;
      }
    }

    return sendResponse(res, 200, true, "Seller analytics fetched successfully", {
      total_orders: orderIds.size,
      gross_revenue: toINR(grossRevenue),
      paid_revenue: toINR(paidRevenue),
      pending_revenue: toINR(pendingRevenue),
    });
  } catch (error) {
    return next(error);
  }
};

export const getOrderById = async (req, res, next) => {
  try {
    const { orderId } = req.params;

    const [orders] = await pool.query("SELECT * FROM orders WHERE id = ?", [orderId]);
    if (orders.length === 0) {
      return sendResponse(res, 404, false, "Order not found");
    }

    const order = orders[0];
    const isBuyerOwner = req.user.role === "buyer" && req.user.id === Number(order.user_id);

    if (!isBuyerOwner) {
      return sendResponse(res, 403, false, "Forbidden: Cannot view this order");
    }

    return sendResponse(res, 200, true, "Order fetched successfully", {
      order: mapOrderSummary(order),
      items: await mapOrderItems(order.id),
    });
  } catch (error) {
    return next(error);
  }
};
