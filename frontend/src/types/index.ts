export interface Applicant {
  id: number;
  first_name: string;
  last_name: string;
  created_at: string;
  updated_at: string;
  physical_result?: "ผ่าน" | "ไม่ผ่าน" | "รอตรวจ";
  theory_result?: "ผ่าน" | "ไม่ผ่าน" | "รอตรวจ";
  practical_result?: "ผ่าน" | "ไม่ผ่าน" | "รอตรวจ";
  overall_status?: "ผ่านการทดสอบ" | "ไม่ผ่านการทดสอบ" | "รอพิจารณา";
  physical_test_date?: string;
  theory_test_date?: string;
  practical_test_date?: string;
  total_score?: number;
}

export interface ApplicantDetail extends Applicant {
  color_blind_test?: boolean;
  long_sight_test?: boolean;
  astigmatism_test?: boolean;
  reflex_test?: boolean;
  traffic_signs_score?: number;
  road_lines_score?: number;
  right_of_way_score?: number;
}

export interface PhysicalTest {
  color_blind_test: boolean;
  long_sight_test: boolean;
  astigmatism_test: boolean;
  reflex_test: boolean;
}

export interface TheoryTest {
  traffic_signs_score: number;
  road_lines_score: number;
  right_of_way_score: number;
}

export interface PracticalTest {
  result: "ผ่าน" | "ไม่ผ่าน" | "รอตรวจ";
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
}

export interface DailySummary {
  date: string;
  summary: {
    total_applicants: number;
    physical_tests: {
      taken: number;
      passed: number;
      failed: number;
    };
    theory_tests: {
      taken: number;
      passed: number;
      failed: number;
    };
    practical_tests: {
      taken: number;
      passed: number;
      failed: number;
    };
    overall: {
      passed: number;
      failed: number;
      pending: number;
    };
  };
}

export interface ApplicantStatusReport {
  statistics: {
    total: number;
    passed: number;
    failed: number;
    pending: number;
  };
  applicants: Applicant[];
}
