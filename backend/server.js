
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const aiRoutes = require("./services/aiRoutes");

const app = express();

const allowedOrigins = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:5174",
  "http://127.0.0.1:5174",
];

app.use(cors({
  origin: allowedOrigins,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
}));

app.use(express.json({ limit: "2mb" }));

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Welcome to CODEMentor AI Backend!",
  });
});

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    backend: "Connected",
    model: process.env.OLLAMA_MODEL || "qwen2.5-coder:3b",
  });
});

app.use("/api/ai", aiRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log("------------------------------------");
  console.log("  CODEMentor AI Backend Started");
  console.log(`  Server: http://localhost:${PORT}`);
  console.log(`  Model: ${process.env.OLLAMA_MODEL || "qwen2.5-coder:3b"}`);
  console.log("------------------------------------");
});
