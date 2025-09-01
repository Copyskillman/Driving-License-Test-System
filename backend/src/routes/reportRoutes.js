const express = require("express");
const ReportController = require("../controllers/reportController");

const router = express.Router();

router.get("/daily-summary", ReportController.getDailySummary);
router.get("/applicant-status", ReportController.getApplicantStatus);

module.exports = router;
