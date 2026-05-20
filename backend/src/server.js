require("dotenv").config({ override: true });
const express = require("express");
const cors = require("cors");

const menuRoutes = require("./routes/menu");
const chatRoutes = require("./routes/chat");
const recommendRoutes = require("./routes/recommend");

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ status: "ok", service: "Intelligent Bistro API", time: new Date().toISOString() });
});

app.use("/api/menu", menuRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/recommend", recommendRoutes);

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`🍽️  Intelligent Bistro API running on port ${PORT}`);
});
