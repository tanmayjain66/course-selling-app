import express from "express";
import dotenv from "dotenv";
import mongoose from "mongoose";
import { v2 as cloudinary } from "cloudinary";
import courseRoutes from "./routes/course.route.js";
import userRoutes from "./routes/user.route.js";
import fileUpload from "express-fileupload";
import adminRoutes from "./routes/admin.route.js";
import cookieParser from "cookie-parser";
import { config } from "dotenv";
import { success } from "zod";
import cors from "cors";
import orderRoute from "./routes/order.route.js";


dotenv.config();
console.log("Environment Variables Loaded:", process.env.JWT_ADMIN_PASSWORD);

const app = express();
app.use(cookieParser());

app.use(
  fileUpload({
    useTempFiles: true,
    tempFileDir: "./tmp/",
    createParentPath: true,
  })
);

app.use(cors({
  origin: process.env.FRONTENED_URL, // ✅ Adjust to your frontend URL
  credentials: true, 
  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"],
  exposedHeaders: ["Content-Disposition"],

  preflightContinue: false,
  optionsSuccessStatus: 204, // For legacy browser support
}));
app.use(express.urlencoded({ extended: true }));
app.use(express.json()); // ✅ required for body parsing



// Routes
app.get("/", (req, res) => {
  res.send("Hello World!");
});
app.use("/api/v1/course", courseRoutes);
app.use("/api/v1/user", userRoutes);
app.use("/api/v1/admin", adminRoutes);
app.use("/api/v1/order",orderRoute);

// Cloudinary Configuration
cloudinary.config({
  cloud_name: process.env.cloud_name,
  api_key: process.env.api_key,
  api_secret: process.env.api_secret,
});


// Start Server inside async function
const port = process.env.PORT || 3000;
const DB_URI = process.env.MONGO_URI;

const startServer = async () => {
  try {
    await mongoose.connect(DB_URI);
    console.log("Connected to MongoDB");

    app.listen(port, () => {
      console.log(`Server is Running on http://localhost:${port}`);
    });
  } catch (err) {
    console.error("Error connecting to MongoDB:", err);
  }
  // Global error handler (must be last)
app.use((err, req, res, next) => {
  console.error("Unhandled Error:", err);
  if (!res.headersSent) {
    res.status(500).json({ error: "Something went wrong" });
  } else {
    res.end();
  }
});
  // Prevent server crash
  process.on("uncaughtException", (err) => {
    console.error("Uncaught Exception:", err);
    process.exit(1); // Exit the process to prevent further issues
  });

  process.on("unhandledRejection", (reason, promise) => {
    console.error("Unhandled Rejection at:", promise, "reason:", reason);
    process.exit(1); // Exit the process to prevent further issues
});

  };

startServer();  // Invoke the async function
