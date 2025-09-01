const ApplicantModel = require("../models/applicantModel");

// Helper function to determine overall status
const getApplicantStatus = (physicalResult, theoryResult, practicalResult) => {
  if (!physicalResult || !theoryResult || !practicalResult) {
    return "รอพิจารณา";
  }

  if (
    physicalResult === "ผ่าน" &&
    theoryResult === "ผ่าน" &&
    practicalResult === "ผ่าน"
  ) {
    return "ผ่านการทดสอบ";
  }

  if (
    physicalResult === "ไม่ผ่าน" ||
    theoryResult === "ไม่ผ่าน" ||
    practicalResult === "ไม่ผ่าน"
  ) {
    return "ไม่ผ่านการทดสอบ";
  }

  return "รอพิจารณา";
};

class ApplicantController {
  // GET /api/applicants
  static async getAllApplicants(req, res) {
    try {
      const applicants = await ApplicantModel.getAll();

      // Add overall status to each applicant
      const applicantsWithStatus = applicants.map((applicant) => ({
        ...applicant,
        overall_status: getApplicantStatus(
          applicant.physical_result,
          applicant.theory_result,
          applicant.practical_result
        ),
      }));

      res.json({
        success: true,
        data: applicantsWithStatus,
      });
    } catch (error) {
      console.error("Error fetching applicants:", error);
      res.status(500).json({
        success: false,
        message: "เกิดข้อผิดพลาดในการดึงข้อมูลผู้สมัคร",
      });
    }
  }

  // GET /api/applicants/:id
  static async getApplicantById(req, res) {
    try {
      const { id } = req.params;
      const applicant = await ApplicantModel.getById(id);

      if (!applicant) {
        return res.status(404).json({
          success: false,
          message: "ไม่พบข้อมูลผู้สมัคร",
        });
      }

      // Add overall status
      applicant.overall_status = getApplicantStatus(
        applicant.physical_result,
        applicant.theory_result,
        applicant.practical_result
      );

      res.json({
        success: true,
        data: applicant,
      });
    } catch (error) {
      console.error("Error fetching applicant:", error);
      res.status(500).json({
        success: false,
        message: "เกิดข้อผิดพลาดในการดึงข้อมูลผู้สมัคร",
      });
    }
  }

  // GET /api/applicants/search?q=keyword
  static async searchApplicants(req, res) {
    try {
      const { q } = req.query;

      if (!q) {
        return res.status(400).json({
          success: false,
          message: "กรุณาระบุคำค้นหา",
        });
      }

      const applicants = await ApplicantModel.search(q);

      // Add overall status to each applicant
      const applicantsWithStatus = applicants.map((applicant) => ({
        ...applicant,
        overall_status: getApplicantStatus(
          applicant.physical_result,
          applicant.theory_result,
          applicant.practical_result
        ),
      }));

      res.json({
        success: true,
        data: applicantsWithStatus,
      });
    } catch (error) {
      console.error("Error searching applicants:", error);
      res.status(500).json({
        success: false,
        message: "เกิดข้อผิดพลาดในการค้นหาผู้สมัคร",
      });
    }
  }

  // POST /api/applicants
  static async createApplicant(req, res) {
    try {
      const { first_name, last_name } = req.body;

      if (!first_name || !last_name) {
        return res.status(400).json({
          success: false,
          message: "กรุณาระบุชื่อและนามสกุล",
        });
      }

      const applicant = await ApplicantModel.create({ first_name, last_name });

      res.status(201).json({
        success: true,
        data: applicant,
        message: "เพิ่มผู้สมัครสำเร็จ",
      });
    } catch (error) {
      console.error("Error creating applicant:", error);
      res.status(500).json({
        success: false,
        message: "เกิดข้อผิดพลาดในการเพิ่มผู้สมัคร",
      });
    }
  }

  // PUT /api/applicants/:id
  static async updateApplicant(req, res) {
    try {
      const { id } = req.params;
      const { first_name, last_name } = req.body;

      if (!first_name || !last_name) {
        return res.status(400).json({
          success: false,
          message: "กรุณาระบุชื่อและนามสกุล",
        });
      }

      const applicant = await ApplicantModel.update(id, {
        first_name,
        last_name,
      });

      res.json({
        success: true,
        data: applicant,
        message: "แก้ไขข้อมูลผู้สมัครสำเร็จ",
      });
    } catch (error) {
      console.error("Error updating applicant:", error);
      res.status(500).json({
        success: false,
        message: "เกิดข้อผิดพลาดในการแก้ไขข้อมูลผู้สมัคร",
      });
    }
  }

  // DELETE /api/applicants/:id
  static async deleteApplicant(req, res) {
    try {
      const { id } = req.params;
      const deleted = await ApplicantModel.delete(id);

      if (!deleted) {
        return res.status(404).json({
          success: false,
          message: "ไม่พบข้อมูลผู้สมัคร",
        });
      }

      res.json({
        success: true,
        message: "ลบข้อมูลผู้สมัครสำเร็จ",
      });
    } catch (error) {
      console.error("Error deleting applicant:", error);
      res.status(500).json({
        success: false,
        message: "เกิดข้อผิดพลาดในการลบข้อมูลผู้สมัคร",
      });
    }
  }

  // POST /api/applicants/:id/physical-test
  static async savePhysicalTest(req, res) {
    try {
      const { id } = req.params;
      const testData = req.body;

      const result = await ApplicantModel.savePhysicalTest(id, testData);

      res.json({
        success: true,
        data: result,
        message: "บันทึกผลทดสอบร่างกายสำเร็จ",
      });
    } catch (error) {
      console.error("Error saving physical test:", error);
      res.status(500).json({
        success: false,
        message: "เกิดข้อผิดพลาดในการบันทึกผลทดสอบร่างกาย",
      });
    }
  }

  // POST /api/applicants/:id/theory-test
  static async saveTheoryTest(req, res) {
    try {
      const { id } = req.params;
      const testData = req.body;

      const result = await ApplicantModel.saveTheoryTest(id, testData);

      res.json({
        success: true,
        data: result,
        message: "บันทึกผลทดสอบทฤษฎีสำเร็จ",
      });
    } catch (error) {
      console.error("Error saving theory test:", error);
      res.status(500).json({
        success: false,
        message: "เกิดข้อผิดพลาดในการบันทึกผลทดสอบทฤษฎี",
      });
    }
  }

  // POST /api/applicants/:id/practical-test
  static async savePracticalTest(req, res) {
    try {
      const { id } = req.params;
      const testData = req.body;

      const result = await ApplicantModel.savePracticalTest(id, testData);

      res.json({
        success: true,
        data: result,
        message: "บันทึกผลทดสอบปฏิบัติสำเร็จ",
      });
    } catch (error) {
      console.error("Error saving practical test:", error);
      res.status(500).json({
        success: false,
        message: "เกิดข้อผิดพลาดในการบันทึกผลทดสอบปฏิบัติ",
      });
    }
  }
}

module.exports = ApplicantController;
