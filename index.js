import express from "express";
import dotenv from "dotenv";
import { connectDb } from "./database/db.js";
import Stripe from "stripe";
import cors from "cors";

// Load environment variables first
dotenv.config();

const app = express();

// Debug check
console.log("Stripe Key Loaded?", process.env.STRIPE_SECRET_KEY ? "Yes" : "No");


const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2024-06-20", // ✅ latest stable version
});

app.set("stripe", stripe);

// Middlewares
app.use(express.json());
app.use(cors());

const port = process.env.PORT || 5000;

app.get("/", (req, res) => {
  res.send("Server is working");
});

app.use("/uploads", express.static("uploads"));

// Import routes
import userRoutes from "./routes/user.js";
import courseRoutes from "./routes/course.js";
import adminRoutes from "./routes/admin.js";

// Use routes
app.use("/api", userRoutes);
app.use("/api", courseRoutes);
app.use("/api", adminRoutes);

// Start server
app.listen(port, () => {
  console.log(`✅ Server is running on http://localhost:${port}`);
  connectDb();
});
