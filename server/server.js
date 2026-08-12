const express = require("express");
const cors = require("cors");
require("dotenv").config();

const supabase = require("./config/supabase");

const authRoutes = require("./routes/auth");
const authMiddleware = require("./middleware/authMiddleware");
const userRoutes = require("./routes/user");
const charityRoutes = require("./routes/charities");
const drawRoutes = require("./routes/draws");

const app = express();

app.use(cors());
app.use(express.json());

// =========================
// ROUTES
// =========================

app.use("/api/auth", authRoutes);

app.use("/api/users", userRoutes);

app.use("/api/charities", charityRoutes);

app.use("/api/draws", drawRoutes);

// =========================
// PROTECTED TEST ROUTE
// =========================

app.get("/api/protected", authMiddleware, (req, res) => {
  res.json({
    success: true,
    message: "Protected API accessed successfully",
    user: req.user,
  });
});

// =========================
// HOME
// =========================

app.get("/", (req, res) => {
  res.json({
    message: "Digital Heroes Assessment API is running successfully",
  });
});

// =========================
// DATABASE TEST
// =========================

app.get("/api/test-db", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("charities")
      .select("id, name, description");

    if (error) {
      return res.status(500).json({
        success: false,
        error: error.message,
      });
    }

    res.json({
      success: true,
      message: "Supabase database connected successfully",
      charities: data,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

// =========================
// SERVER
// =========================

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});