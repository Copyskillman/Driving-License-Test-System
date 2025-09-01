const express = require("express");
const ApplicantController = require("../controllers/applicantController");

const router = express.Router();

// Applicant CRUD routes
router.get("/", ApplicantController.getAllApplicants);
router.get("/search", ApplicantController.searchApplicants);
router.get("/:id", ApplicantController.getApplicantById);
router.post("/", ApplicantController.createApplicant);
router.put("/:id", ApplicantController.updateApplicant);
router.delete("/:id", ApplicantController.deleteApplicant);

// Test result routes
router.post("/:id/physical-test", ApplicantController.savePhysicalTest);
router.put("/:id/physical-test", ApplicantController.savePhysicalTest);
router.post("/:id/theory-test", ApplicantController.saveTheoryTest);
router.put("/:id/theory-test", ApplicantController.saveTheoryTest);
router.post("/:id/practical-test", ApplicantController.savePracticalTest);
router.put("/:id/practical-test", ApplicantController.savePracticalTest);

module.exports = router;
