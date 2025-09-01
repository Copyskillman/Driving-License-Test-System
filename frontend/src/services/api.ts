import axios from "axios";
import type {
  Applicant,
  ApplicantDetail,
  PhysicalTest,
  TheoryTest,
  PracticalTest,
  ApiResponse,
  DailySummary,
  ApplicantStatusReport,
} from "../types/index";

const API_BASE_URL = "http://localhost:3001/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Applicant API
export const applicantApi = {
  // Get all applicants
  getAll: async (): Promise<Applicant[]> => {
    const response = await api.get<ApiResponse<Applicant[]>>("/applicants");
    return response.data.data || [];
  },

  // Get applicant by ID
  getById: async (id: number): Promise<ApplicantDetail | null> => {
    const response = await api.get<ApiResponse<ApplicantDetail>>(
      `/applicants/${id}`
    );
    return response.data.data || null;
  },

  // Search applicants
  search: async (keyword: string): Promise<Applicant[]> => {
    const response = await api.get<ApiResponse<Applicant[]>>(
      `/applicants/search?q=${encodeURIComponent(keyword)}`
    );
    return response.data.data || [];
  },

  // Create new applicant
  create: async (applicant: {
    first_name: string;
    last_name: string;
  }): Promise<Applicant> => {
    const response = await api.post<ApiResponse<Applicant>>(
      "/applicants",
      applicant
    );
    return response.data.data!;
  },

  // Update applicant
  update: async (
    id: number,
    applicant: { first_name: string; last_name: string }
  ): Promise<Applicant> => {
    const response = await api.put<ApiResponse<Applicant>>(
      `/applicants/${id}`,
      applicant
    );
    return response.data.data!;
  },

  // Delete applicant
  delete: async (id: number): Promise<void> => {
    await api.delete(`/applicants/${id}`);
  },

  // Save physical test
  savePhysicalTest: async (
    id: number,
    testData: PhysicalTest
  ): Promise<void> => {
    await api.post(`/applicants/${id}/physical-test`, testData);
  },

  // Save theory test
  saveTheoryTest: async (id: number, testData: TheoryTest): Promise<void> => {
    await api.post(`/applicants/${id}/theory-test`, testData);
  },

  // Save practical test
  savePracticalTest: async (
    id: number,
    testData: PracticalTest
  ): Promise<void> => {
    await api.post(`/applicants/${id}/practical-test`, testData);
  },
};

// Reports API
export const reportsApi = {
  // Get daily summary
  getDailySummary: async (date?: string): Promise<DailySummary> => {
    const url = date
      ? `/reports/daily-summary?date=${date}`
      : "/reports/daily-summary";
    const response = await api.get<ApiResponse<DailySummary>>(url);
    return response.data.data!;
  },

  // Get applicant status report
  getApplicantStatus: async (): Promise<ApplicantStatusReport> => {
    const response = await api.get<ApiResponse<ApplicantStatusReport>>(
      "/reports/applicant-status"
    );
    return response.data.data!;
  },
};

export default api;
