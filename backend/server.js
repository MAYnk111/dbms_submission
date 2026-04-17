import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { pool } from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import cartRoutes from "./routes/cartRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import healthRoutes from "./routes/healthRoutes.js";
import { errorHandler, notFound } from "./middleware/errorMiddleware.js";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || 5000);

const defaultOrigins = [
  "http://localhost:3000",
  "http://localhost:5173",
  "http://localhost:8080",
];

const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(",").map((origin) => origin.trim())
  : defaultOrigins;

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("CORS blocked for this origin"));
    },
    credentials: true,
  })
);
app.use(express.json());

const redactBody = (body) => {
  if (!body || typeof body !== "object") {
    return body;
  }

  const clone = { ...body };
  if (clone.password) {
    clone.password = "***";
  }
  return clone;
};

app.use((req, res, next) => {
  const hasBody = req.body && Object.keys(req.body).length > 0;
  console.log(
    `[REQ] ${req.method} ${req.originalUrl}${hasBody ? ` body=${JSON.stringify(redactBody(req.body))}` : ""}`
  );
  return next();
});

app.get("/", (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Ecommerce API running",
    data: {
      service: "apex-marketplace-backend",
      version: "1.0.0",
    },
  });
});

app.use("/api/health", healthRoutes);

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);

app.use(notFound);
app.use(errorHandler);

const ensureOrderAddressColumn = async () => {
  const [columns] = await pool.query("SHOW COLUMNS FROM orders LIKE 'address'");

  if (columns.length === 0) {
    await pool.query("ALTER TABLE orders ADD COLUMN address TEXT AFTER user_id");
  }
};

const start = async () => {
  try {
    await ensureOrderAddressColumn();
    app.listen(PORT, () => {
      console.log(`Backend running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start backend", error);
    process.exit(1);
  }
};

void start();
