const { getConnection } = require("../config/database");
const dayjs = require("dayjs");

class ReportController {
  // GET /api/reports/daily-summary
  static async getDailySummary(req, res) {
    try {
      const connection = getConnection();
      const { date } = req.query;

      // Use provided date or today
      const targetDate = date ? dayjs(date) : dayjs();
      const dateStr = targetDate.format("YYYY-MM-DD");

      // Get daily statistics
      const summaryQuery = `
                SELECT 
                    COUNT(DISTINCT a.id) as total_applicants,
                    COUNT(DISTINCT pt.applicant_id) as physical_tests_taken,
                    COUNT(DISTINCT tt.applicant_id) as theory_tests_taken,
                    COUNT(DISTINCT prt.applicant_id) as practical_tests_taken,
                    SUM(CASE WHEN pt.result = 'ผ่าน' THEN 1 ELSE 0 END) as physical_passed,
                    SUM(CASE WHEN pt.result = 'ไม่ผ่าน' THEN 1 ELSE 0 END) as physical_failed,
                    SUM(CASE WHEN tt.result = 'ผ่าน' THEN 1 ELSE 0 END) as theory_passed,
                    SUM(CASE WHEN tt.result = 'ไม่ผ่าน' THEN 1 ELSE 0 END) as theory_failed,
                    SUM(CASE WHEN prt.result = 'ผ่าน' THEN 1 ELSE 0 END) as practical_passed,
                    SUM(CASE WHEN prt.result = 'ไม่ผ่าน' THEN 1 ELSE 0 END) as practical_failed
                FROM applicants a
                LEFT JOIN physical_tests pt ON a.id = pt.applicant_id AND DATE(pt.test_date) = ?
                LEFT JOIN theory_tests tt ON a.id = tt.applicant_id AND DATE(tt.test_date) = ?
                LEFT JOIN practical_tests prt ON a.id = prt.applicant_id AND DATE(prt.test_date) = ?
                WHERE DATE(a.created_at) <= ?
            `;

      const [summaryRows] = await connection.execute(summaryQuery, [
        dateStr,
        dateStr,
        dateStr,
        dateStr,
      ]);
      const summary = summaryRows[0];

      // Get overall pass/fail statistics
      const overallQuery = `
                SELECT 
                    a.id,
                    a.first_name,
                    a.last_name,
                    pt.result as physical_result,
                    tt.result as theory_result,
                    prt.result as practical_result
                FROM applicants a
                LEFT JOIN physical_tests pt ON a.id = pt.applicant_id
                LEFT JOIN theory_tests tt ON a.id = tt.applicant_id
                LEFT JOIN practical_tests prt ON a.id = prt.applicant_id
                WHERE DATE(a.created_at) <= ?
            `;

      const [overallRows] = await connection.execute(overallQuery, [dateStr]);

      let overallPassed = 0;
      let overallFailed = 0;
      let pending = 0;

      overallRows.forEach((row) => {
        if (
          row.physical_result === "ผ่าน" &&
          row.theory_result === "ผ่าน" &&
          row.practical_result === "ผ่าน"
        ) {
          overallPassed++;
        } else if (
          row.physical_result === "ไม่ผ่าน" ||
          row.theory_result === "ไม่ผ่าน" ||
          row.practical_result === "ไม่ผ่าน"
        ) {
          overallFailed++;
        } else {
          pending++;
        }
      });

      res.json({
        success: true,
        data: {
          date: dateStr,
          summary: {
            total_applicants: parseInt(summary.total_applicants) || 0,
            physical_tests: {
              taken: parseInt(summary.physical_tests_taken) || 0,
              passed: parseInt(summary.physical_passed) || 0,
              failed: parseInt(summary.physical_failed) || 0,
            },
            theory_tests: {
              taken: parseInt(summary.theory_tests_taken) || 0,
              passed: parseInt(summary.theory_passed) || 0,
              failed: parseInt(summary.theory_failed) || 0,
            },
            practical_tests: {
              taken: parseInt(summary.practical_tests_taken) || 0,
              passed: parseInt(summary.practical_passed) || 0,
              failed: parseInt(summary.practical_failed) || 0,
            },
            overall: {
              passed: overallPassed,
              failed: overallFailed,
              pending: pending,
            },
          },
        },
      });
    } catch (error) {
      console.error("Error generating daily summary:", error);
      res.status(500).json({
        success: false,
        message: "เกิดข้อผิดพลาดในการสร้างรายงานสรุปรายวัน",
      });
    }
  }

  // GET /api/reports/applicant-status
  static async getApplicantStatus(req, res) {
    try {
      const connection = getConnection();

      const query = `
                SELECT 
                    a.id,
                    a.first_name,
                    a.last_name,
                    a.created_at,
                    pt.result as physical_result,
                    pt.test_date as physical_test_date,
                    tt.total_score,
                    tt.result as theory_result,
                    tt.test_date as theory_test_date,
                    prt.result as practical_result,
                    prt.test_date as practical_test_date
                FROM applicants a
                LEFT JOIN physical_tests pt ON a.id = pt.applicant_id
                LEFT JOIN theory_tests tt ON a.id = tt.applicant_id
                LEFT JOIN practical_tests prt ON a.id = prt.applicant_id
                ORDER BY a.created_at DESC
            `;

      const [rows] = await connection.execute(query);

      // Add overall status to each applicant
      const applicantsWithStatus = rows.map((applicant) => {
        let overallStatus = "รอพิจารณา";

        if (
          applicant.physical_result &&
          applicant.theory_result &&
          applicant.practical_result
        ) {
          if (
            applicant.physical_result === "ผ่าน" &&
            applicant.theory_result === "ผ่าน" &&
            applicant.practical_result === "ผ่าน"
          ) {
            overallStatus = "ผ่านการทดสอบ";
          } else if (
            applicant.physical_result === "ไม่ผ่าน" ||
            applicant.theory_result === "ไม่ผ่าน" ||
            applicant.practical_result === "ไม่ผ่าน"
          ) {
            overallStatus = "ไม่ผ่านการทดสอบ";
          }
        }

        return {
          ...applicant,
          overall_status: overallStatus,
        };
      });

      // Calculate statistics
      const stats = {
        total: applicantsWithStatus.length,
        passed: applicantsWithStatus.filter(
          (a) => a.overall_status === "ผ่านการทดสอบ"
        ).length,
        failed: applicantsWithStatus.filter(
          (a) => a.overall_status === "ไม่ผ่านการทดสอบ"
        ).length,
        pending: applicantsWithStatus.filter(
          (a) => a.overall_status === "รอพิจารณา"
        ).length,
      };

      res.json({
        success: true,
        data: {
          statistics: stats,
          applicants: applicantsWithStatus,
        },
      });
    } catch (error) {
      console.error("Error generating applicant status report:", error);
      res.status(500).json({
        success: false,
        message: "เกิดข้อผิดพลาดในการสร้างรายงานสถานะผู้สมัคร",
      });
    }
  }
}

module.exports = ReportController;
