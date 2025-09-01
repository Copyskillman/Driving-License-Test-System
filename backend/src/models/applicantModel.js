const { getConnection } = require("../config/database");

class ApplicantModel {
  // Get all applicants with their test results
  static async getAll() {
    const connection = getConnection();
    const query = `
            SELECT 
                a.id,
                a.first_name,
                a.last_name,
                a.created_at,
                a.updated_at,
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
    return rows;
  }

  // Get applicant by ID with full details
  static async getById(id) {
    const connection = getConnection();
    const query = `
            SELECT 
                a.*,
                pt.color_blind_test,
                pt.long_sight_test,
                pt.astigmatism_test,
                pt.reflex_test,
                pt.result as physical_result,
                pt.test_date as physical_test_date,
                tt.traffic_signs_score,
                tt.road_lines_score,
                tt.right_of_way_score,
                tt.total_score,
                tt.result as theory_result,
                tt.test_date as theory_test_date,
                prt.result as practical_result,
                prt.test_date as practical_test_date
            FROM applicants a
            LEFT JOIN physical_tests pt ON a.id = pt.applicant_id
            LEFT JOIN theory_tests tt ON a.id = tt.applicant_id
            LEFT JOIN practical_tests prt ON a.id = prt.applicant_id
            WHERE a.id = ?
        `;

    const [rows] = await connection.execute(query, [id]);
    return rows[0];
  }

  // Search applicants by name
  static async search(keyword) {
    const connection = getConnection();
    const query = `
            SELECT 
                a.id,
                a.first_name,
                a.last_name,
                a.created_at,
                pt.result as physical_result,
                tt.result as theory_result,
                prt.result as practical_result
            FROM applicants a
            LEFT JOIN physical_tests pt ON a.id = pt.applicant_id
            LEFT JOIN theory_tests tt ON a.id = tt.applicant_id
            LEFT JOIN practical_tests prt ON a.id = prt.applicant_id
            WHERE a.first_name LIKE ? OR a.last_name LIKE ?
            ORDER BY a.created_at DESC
        `;

    const searchTerm = `%${keyword}%`;
    const [rows] = await connection.execute(query, [searchTerm, searchTerm]);
    return rows;
  }

  // Create new applicant
  static async create(applicantData) {
    const connection = getConnection();
    const query =
      "INSERT INTO applicants (first_name, last_name) VALUES (?, ?)";

    const [result] = await connection.execute(query, [
      applicantData.first_name,
      applicantData.last_name,
    ]);

    return { id: result.insertId, ...applicantData };
  }

  // Update applicant
  static async update(id, applicantData) {
    const connection = getConnection();
    const query =
      "UPDATE applicants SET first_name = ?, last_name = ? WHERE id = ?";

    await connection.execute(query, [
      applicantData.first_name,
      applicantData.last_name,
      id,
    ]);

    return { id, ...applicantData };
  }

  // Delete applicant
  static async delete(id) {
    const connection = getConnection();
    const query = "DELETE FROM applicants WHERE id = ?";

    const [result] = await connection.execute(query, [id]);
    return result.affectedRows > 0;
  }

  // Physical test methods
  static async savePhysicalTest(applicantId, testData) {
    const connection = getConnection();

    // Calculate result
    const passedTests = [
      testData.color_blind_test,
      testData.long_sight_test,
      testData.astigmatism_test,
      testData.reflex_test,
    ].filter((test) => test === true).length;

    const result = passedTests >= 3 ? "ผ่าน" : "ไม่ผ่าน";

    const query = `
            INSERT INTO physical_tests 
            (applicant_id, color_blind_test, long_sight_test, astigmatism_test, reflex_test, result)
            VALUES (?, ?, ?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE
            color_blind_test = VALUES(color_blind_test),
            long_sight_test = VALUES(long_sight_test),
            astigmatism_test = VALUES(astigmatism_test),
            reflex_test = VALUES(reflex_test),
            result = VALUES(result),
            test_date = CURRENT_TIMESTAMP
        `;

    await connection.execute(query, [
      applicantId,
      testData.color_blind_test,
      testData.long_sight_test,
      testData.astigmatism_test,
      testData.reflex_test,
      result,
    ]);

    return { ...testData, result };
  }

  // Theory test methods
  static async saveTheoryTest(applicantId, testData) {
    const connection = getConnection();

    // Calculate result
    const totalScore =
      testData.traffic_signs_score +
      testData.road_lines_score +
      testData.right_of_way_score;
    const maxScore = 150; // 50 x 3 หมวด
    const percentage = (totalScore / maxScore) * 100;
    const result = percentage > 80 ? "ผ่าน" : "ไม่ผ่าน";

    const query = `
            INSERT INTO theory_tests 
            (applicant_id, traffic_signs_score, road_lines_score, right_of_way_score, result)
            VALUES (?, ?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE
            traffic_signs_score = VALUES(traffic_signs_score),
            road_lines_score = VALUES(road_lines_score),
            right_of_way_score = VALUES(right_of_way_score),
            result = VALUES(result),
            test_date = CURRENT_TIMESTAMP
        `;

    await connection.execute(query, [
      applicantId,
      testData.traffic_signs_score,
      testData.road_lines_score,
      testData.right_of_way_score,
      result,
    ]);

    return { ...testData, total_score: totalScore, result };
  }

  // Practical test methods
  static async savePracticalTest(applicantId, testData) {
    const connection = getConnection();

    const query = `
            INSERT INTO practical_tests (applicant_id, result)
            VALUES (?, ?)
            ON DUPLICATE KEY UPDATE
            result = VALUES(result),
            test_date = CURRENT_TIMESTAMP
        `;

    await connection.execute(query, [applicantId, testData.result]);
    return testData;
  }
}

module.exports = ApplicantModel;
