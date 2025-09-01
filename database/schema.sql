-- ระบบบันทึกผลการทดสอบขอใบอนุญาตขับขี่
-- Thai Driving License Test Recording System Database Schema

-- Create database
CREATE DATABASE IF NOT EXISTS driving_license_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Use the database
USE driving_license_db;

-- ตารางผู้สมัครสอบ
CREATE TABLE IF NOT EXISTS applicants (
    id INT PRIMARY KEY AUTO_INCREMENT,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ตารางผลการทดสอบร่างกาย
CREATE TABLE IF NOT EXISTS physical_tests (
    id INT PRIMARY KEY AUTO_INCREMENT,
    applicant_id INT,
    color_blind_test BOOLEAN DEFAULT NULL,
    long_sight_test BOOLEAN DEFAULT NULL,
    astigmatism_test BOOLEAN DEFAULT NULL,
    reflex_test BOOLEAN DEFAULT NULL,
    result ENUM('ผ่าน', 'ไม่ผ่าน', 'รอตรวจ') DEFAULT 'รอตรวจ',
    test_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (applicant_id) REFERENCES applicants(id) ON DELETE CASCADE
);

-- ตารางผลการทดสอบทฤษฎี
CREATE TABLE IF NOT EXISTS theory_tests (
    id INT PRIMARY KEY AUTO_INCREMENT,
    applicant_id INT,
    traffic_signs_score INT DEFAULT 0,
    road_lines_score INT DEFAULT 0,
    right_of_way_score INT DEFAULT 0,
    total_score INT GENERATED ALWAYS AS (traffic_signs_score + road_lines_score + right_of_way_score) STORED,
    result ENUM('ผ่าน', 'ไม่ผ่าน', 'รอตรวจ') DEFAULT 'รอตรวจ',
    test_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (applicant_id) REFERENCES applicants(id) ON DELETE CASCADE
);

-- ตารางผลการทดสอบปฏิบัติ
CREATE TABLE IF NOT EXISTS practical_tests (
    id INT PRIMARY KEY AUTO_INCREMENT,
    applicant_id INT,
    result ENUM('ผ่าน', 'ไม่ผ่าน', 'รอตรวจ') DEFAULT 'รอตรวจ',
    test_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (applicant_id) REFERENCES applicants(id) ON DELETE CASCADE
);

-- Sample data (22+ records)
INSERT IGNORE INTO applicants (id, first_name, last_name) VALUES
(1, 'สมชาย', 'ใจดี'),
(2, 'สมหญิง', 'รักสงบ'),
(3, 'วิชัย', 'มานะ'),
(4, 'สุดา', 'สวยงาม'),
(5, 'ประยุทธ', 'กล้าหาญ'),
(6, 'นิรันดร', 'เจริญ'),
(7, 'วิภา', 'สุขใส'),
(8, 'สมศักดิ์', 'ดีใจ'),
(9, 'อรุณ', 'แสงทอง'),
(10, 'มาลี', 'ดอกไม้'),
(11, 'สมบัติ', 'รวยเงิน'),
(12, 'จิรา', 'สดใส'),
(13, 'ธนา', 'มั่งมี'),
(14, 'สุภา', 'งามสง่า'),
(15, 'วิทยา', 'ฉลาด'),
(16, 'นภา', 'สีฟ้า'),
(17, 'ชัย', 'ชนะ'),
(18, 'ปิยะ', 'น่ารัก'),
(19, 'สิทธิ', 'ถูกต้อง'),
(20, 'อุษา', 'รุ่งอรุณ'),
(21, 'บุญ', 'ทำดี'),
(22, 'ศรี', 'สวยงาม');

-- Sample physical test results
INSERT IGNORE INTO physical_tests (applicant_id, color_blind_test, long_sight_test, astigmatism_test, reflex_test, result) VALUES
(1, TRUE, TRUE, TRUE, TRUE, 'ผ่าน'),
(2, TRUE, TRUE, FALSE, TRUE, 'ผ่าน'),
(3, TRUE, TRUE, TRUE, TRUE, 'ผ่าน'),
(4, FALSE, TRUE, TRUE, TRUE, 'ผ่าน'),
(5, TRUE, FALSE, FALSE, TRUE, 'ไม่ผ่าน'),
(6, TRUE, TRUE, TRUE, TRUE, 'ผ่าน'),
(7, TRUE, TRUE, TRUE, FALSE, 'ผ่าน'),
(8, FALSE, FALSE, TRUE, TRUE, 'ไม่ผ่าน'),
(9, TRUE, TRUE, TRUE, TRUE, 'ผ่าน'),
(10, TRUE, TRUE, FALSE, FALSE, 'ไม่ผ่าน'),
(11, TRUE, TRUE, TRUE, TRUE, 'ผ่าน'),
(12, TRUE, FALSE, TRUE, TRUE, 'ผ่าน'),
(13, TRUE, TRUE, TRUE, TRUE, 'ผ่าน'),
(14, FALSE, TRUE, TRUE, TRUE, 'ผ่าน'),
(15, TRUE, TRUE, TRUE, TRUE, 'ผ่าน'),
(16, TRUE, TRUE, FALSE, TRUE, 'ผ่าน'),
(17, FALSE, FALSE, FALSE, TRUE, 'ไม่ผ่าน'),
(18, TRUE, TRUE, TRUE, TRUE, 'ผ่าน'),
(19, TRUE, TRUE, TRUE, FALSE, 'ผ่าน'),
(20, TRUE, TRUE, TRUE, TRUE, 'ผ่าน'),
(21, TRUE, TRUE, FALSE, TRUE, 'ผ่าน'),
(22, TRUE, TRUE, TRUE, TRUE, 'ผ่าน');

-- Sample theory test results
INSERT IGNORE INTO theory_tests (applicant_id, traffic_signs_score, road_lines_score, right_of_way_score, result) VALUES
(1, 45, 42, 48, 'ผ่าน'),
(2, 30, 25, 35, 'ไม่ผ่าน'),
(3, 40, 38, 35, 'ไม่ผ่าน'),
(4, 48, 45, 47, 'ผ่าน'),
(5, 42, 40, 43, 'ผ่าน'),
(6, 35, 30, 28, 'ไม่ผ่าน'),
(7, 46, 44, 45, 'ผ่าน'),
(8, 41, 39, 42, 'ผ่าน'),
(9, 47, 46, 48, 'ผ่าน'),
(10, 25, 28, 30, 'ไม่ผ่าน'),
(11, 44, 42, 45, 'ผ่าน'),
(12, 38, 35, 40, 'ไม่ผ่าน'),
(13, 49, 47, 46, 'ผ่าน'),
(14, 43, 41, 44, 'ผ่าน'),
(15, 45, 43, 47, 'ผ่าน'),
(16, 32, 29, 31, 'ไม่ผ่าน'),
(17, 40, 38, 41, 'ไม่ผ่าน'),
(18, 46, 44, 48, 'ผ่าน'),
(19, 42, 40, 43, 'ผ่าน'),
(20, 48, 46, 49, 'ผ่าน'),
(21, 41, 39, 42, 'ผ่าน'),
(22, 47, 45, 46, 'ผ่าน');

-- Sample practical test results
INSERT IGNORE INTO practical_tests (applicant_id, result) VALUES
(1, 'ผ่าน'),
(2, 'รอตรวจ'),
(3, 'ไม่ผ่าน'),
(4, 'ผ่าน'),
(5, 'รอตรวจ'),
(6, 'รอตรวจ'),
(7, 'ผ่าน'),
(8, 'รอตรวจ'),
(9, 'ผ่าน'),
(10, 'รอตรวจ'),
(11, 'ผ่าน'),
(12, 'รอตรวจ'),
(13, 'ผ่าน'),
(14, 'ผ่าน'),
(15, 'ผ่าน'),
(16, 'รอตรวจ'),
(17, 'รอตรวจ'),
(18, 'ผ่าน'),
(19, 'ไม่ผ่าน'),
(20, 'ผ่าน'),
(21, 'ผ่าน'),
(22, 'ผ่าน');

SELECT 'Database setup completed successfully!' as message;