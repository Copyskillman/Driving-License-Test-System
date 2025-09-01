const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { createConnection } = require("./config/database");
const applicantRoutes = require("./routes/applicantRoutes");
const reportRoutes = require("./routes/reportRoutes");

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/applicants", applicantRoutes);
app.use("/api/reports", reportRoutes);

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Thai Driving License Test API is running",
    timestamp: new Date().toISOString(),
  });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: "เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์",
  });
});

app.use("*", (req, res) => {
  res.status(404).json({
    success: false,
    message: "ไม่พบเส้นทาง API ที่ระบุ",
  });
});

const startServer = async () => {
  try {
    await createConnection();

    app.listen(PORT, () => {
      console.log(`🚀 Server is running on port ${PORT}`);
      console.log(`📊 API Health Check: http://localhost:${PORT}/api/health`);
      console.log(
        `📝 API Documentation: http://localhost:${PORT}/api/applicants`
      );
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

startServer();
