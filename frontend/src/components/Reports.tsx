import React, { useState, useEffect } from "react";
import type { DailySummary, ApplicantStatusReport } from "../types/index";
import { reportsApi } from "../services/api";
import dayjs from "dayjs";

const Reports: React.FC = () => {
  const [activeTab, setActiveTab] = useState<"daily" | "status">("daily");
  const [dailySummary, setDailySummary] = useState<DailySummary | null>(null);
  const [statusReport, setStatusReport] =
    useState<ApplicantStatusReport | null>(null);
  const [selectedDate, setSelectedDate] = useState(
    dayjs().format("YYYY-MM-DD")
  );
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadDailySummary = async (date?: string) => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await reportsApi.getDailySummary(date);
      setDailySummary(data);
    } catch (err) {
      setError("เกิดข้อผิดพลาดในการโหลดรายงานสรุปรายวัน");
      console.error("Error loading daily summary:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const loadStatusReport = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await reportsApi.getApplicantStatus();
      setStatusReport(data);
    } catch (err) {
      setError("เกิดข้อผิดพลาดในการโหลดรายงานสถานะผู้สมัคร");
      console.error("Error loading status report:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === "daily") {
      loadDailySummary(selectedDate);
    } else {
      loadStatusReport();
    }
  }, [activeTab, selectedDate]);

  const StatCard: React.FC<{ title: string; value: number; color: string }> = ({
    title,
    value,
    color,
  }) => (
    <div className={`bg-white rounded-lg shadow-md p-4 border-l-4 ${color}`}>
      <div className="text-sm font-medium text-gray-600">{title}</div>
      <div className="text-2xl font-bold text-gray-900">{value}</div>
    </div>
  );

  const TestStatsCard: React.FC<{
    title: string;
    stats: { taken: number; passed: number; failed: number };
  }> = ({ title, stats }) => (
    <div className="bg-white rounded-lg shadow-md p-4">
      <h4 className="text-lg font-medium text-gray-900 mb-3">{title}</h4>
      <div className="space-y-2">
        <div className="flex justify-between">
          <span className="text-sm text-gray-600">ทำการทดสอบ:</span>
          <span className="font-medium">{stats.taken} คน</span>
        </div>
        <div className="flex justify-between">
          <span className="text-sm text-green-600">ผ่าน:</span>
          <span className="font-medium text-green-600">{stats.passed} คน</span>
        </div>
        <div className="flex justify-between">
          <span className="text-sm text-red-600">ไม่ผ่าน:</span>
          <span className="font-medium text-red-600">{stats.failed} คน</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-md">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-800">
            รายงานและสถิติ
          </h2>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            <button
              onClick={() => setActiveTab("daily")}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === "daily"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              รายงานสรุปรายวัน
            </button>
            <button
              onClick={() => setActiveTab("status")}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === "status"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              รายงานสถานะผู้สมัคร
            </button>
          </nav>
        </div>

        <div className="p-6">
          {/* Daily Summary Tab */}
          {activeTab === "daily" && (
            <div className="space-y-6">
              <div className="flex items-center space-x-4">
                <label className="text-sm font-medium text-gray-700">
                  เลือกวันที่:
                </label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {isLoading && (
                <div className="text-center py-8">
                  <div className="text-gray-500">กำลังโหลดข้อมูล...</div>
                </div>
              )}

              {error && (
                <div className="text-center py-8">
                  <div className="text-red-600">{error}</div>
                </div>
              )}

              {dailySummary && !isLoading && (
                <div className="space-y-6">
                  <div className="text-lg font-medium text-gray-900">
                    รายงานสรุปประจำวันที่{" "}
                    {dayjs(dailySummary.date).format("DD/MM/YYYY")}
                  </div>

                  {/* Overall Statistics */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <StatCard
                      title="ผู้สมัครทั้งหมด"
                      value={dailySummary.summary.total_applicants}
                      color="border-blue-500"
                    />
                    <StatCard
                      title="ผ่านการทดสอบ"
                      value={dailySummary.summary.overall.passed}
                      color="border-green-500"
                    />
                    <StatCard
                      title="ไม่ผ่านการทดสอบ"
                      value={dailySummary.summary.overall.failed}
                      color="border-red-500"
                    />
                    <StatCard
                      title="รอพิจารณา"
                      value={dailySummary.summary.overall.pending}
                      color="border-yellow-500"
                    />
                  </div>

                  {/* Test Statistics */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <TestStatsCard
                      title="การทดสอบร่างกาย"
                      stats={dailySummary.summary.physical_tests}
                    />
                    <TestStatsCard
                      title="การทดสอบทฤษฎี"
                      stats={dailySummary.summary.theory_tests}
                    />
                    <TestStatsCard
                      title="การทดสอบปฏิบัติ"
                      stats={dailySummary.summary.practical_tests}
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Status Report Tab */}
          {activeTab === "status" && (
            <div className="space-y-6">
              {isLoading && (
                <div className="text-center py-8">
                  <div className="text-gray-500">กำลังโหลดข้อมูล...</div>
                </div>
              )}

              {error && (
                <div className="text-center py-8">
                  <div className="text-red-600">{error}</div>
                </div>
              )}

              {statusReport && !isLoading && (
                <div className="space-y-6">
                  <div className="text-lg font-medium text-gray-900">
                    รายงานสถานะผู้สมัครทั้งหมด
                  </div>

                  {/* Statistics Overview */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <StatCard
                      title="ผู้สมัครทั้งหมด"
                      value={statusReport.statistics.total}
                      color="border-blue-500"
                    />
                    <StatCard
                      title="ผ่านการทดสอบ"
                      value={statusReport.statistics.passed}
                      color="border-green-500"
                    />
                    <StatCard
                      title="ไม่ผ่านการทดสอบ"
                      value={statusReport.statistics.failed}
                      color="border-red-500"
                    />
                    <StatCard
                      title="รอพิจารณา"
                      value={statusReport.statistics.pending}
                      color="border-yellow-500"
                    />
                  </div>

                  {/* Detailed List */}
                  <div className="bg-white rounded-lg shadow-md overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-200">
                      <h3 className="text-lg font-medium text-gray-900">
                        รายละเอียดผู้สมัคร
                      </h3>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              ผู้สมัคร
                            </th>
                            <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                              ร่างกาย
                            </th>
                            <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                              ทฤษฎี
                            </th>
                            <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                              ปฏิบัติ
                            </th>
                            <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                              สถานะรวม
                            </th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {statusReport.applicants.map((applicant) => (
                            <tr key={applicant.id} className="hover:bg-gray-50">
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="text-sm font-medium text-gray-900">
                                  {applicant.first_name} {applicant.last_name}
                                </div>
                                <div className="text-sm text-gray-500">
                                  ID: {applicant.id}
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-center">
                                <span
                                  className={`px-2 py-1 text-xs font-semibold rounded-full ${
                                    applicant.physical_result === "ผ่าน"
                                      ? "bg-green-100 text-green-800"
                                      : applicant.physical_result === "ไม่ผ่าน"
                                      ? "bg-red-100 text-red-800"
                                      : "bg-gray-100 text-gray-800"
                                  }`}
                                >
                                  {applicant.physical_result || "รอตรวจ"}
                                </span>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-center">
                                <span
                                  className={`px-2 py-1 text-xs font-semibold rounded-full ${
                                    applicant.theory_result === "ผ่าน"
                                      ? "bg-green-100 text-green-800"
                                      : applicant.theory_result === "ไม่ผ่าน"
                                      ? "bg-red-100 text-red-800"
                                      : "bg-gray-100 text-gray-800"
                                  }`}
                                >
                                  {applicant.theory_result || "รอตรวจ"}
                                </span>
                                {applicant.total_score && (
                                  <div className="text-xs text-gray-500 mt-1">
                                    {applicant.total_score}/150
                                  </div>
                                )}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-center">
                                <span
                                  className={`px-2 py-1 text-xs font-semibold rounded-full ${
                                    applicant.practical_result === "ผ่าน"
                                      ? "bg-green-100 text-green-800"
                                      : applicant.practical_result === "ไม่ผ่าน"
                                      ? "bg-red-100 text-red-800"
                                      : "bg-gray-100 text-gray-800"
                                  }`}
                                >
                                  {applicant.practical_result || "รอตรวจ"}
                                </span>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-center">
                                <span
                                  className={`px-2 py-1 text-xs font-semibold rounded-full ${
                                    applicant.overall_status === "ผ่านการทดสอบ"
                                      ? "bg-green-100 text-green-800"
                                      : applicant.overall_status ===
                                        "ไม่ผ่านการทดสอบ"
                                      ? "bg-red-100 text-red-800"
                                      : "bg-yellow-100 text-yellow-800"
                                  }`}
                                >
                                  {applicant.overall_status === "ผ่านการทดสอบ"
                                    ? "ผ่าน"
                                    : applicant.overall_status ===
                                      "ไม่ผ่านการทดสอบ"
                                    ? "ไม่ผ่าน"
                                    : "รอพิจารณา"}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Reports;
