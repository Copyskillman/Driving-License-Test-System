import React, { useState, useEffect } from "react";
import type { Applicant } from "../types/index";
import { applicantApi } from "../services/api";

interface ApplicantListProps {
  onEdit: (applicant: Applicant) => void;
  onViewTests: (applicant: Applicant) => void;
  refreshTrigger?: number;
}

const ApplicantList: React.FC<ApplicantListProps> = ({
  onEdit,
  onViewTests,
  refreshTrigger,
}) => {
  const [applicants, setApplicants] = useState<Applicant[]>([]);
  const [filteredApplicants, setFilteredApplicants] = useState<Applicant[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadApplicants = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await applicantApi.getAll();
      setApplicants(data);
      setFilteredApplicants(data);
    } catch (err) {
      setError("เกิดข้อผิดพลาดในการโหลดข้อมูลผู้สมัคร");
      console.error("Error loading applicants:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadApplicants();
  }, [refreshTrigger]);

  useEffect(() => {
    if (searchTerm.trim() === "") {
      setFilteredApplicants(applicants);
    } else {
      const filtered = applicants.filter(
        (applicant) =>
          applicant.first_name
            .toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          applicant.last_name.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredApplicants(filtered);
    }
  }, [searchTerm, applicants]);

  const handleDelete = async (id: number, name: string) => {
    if (window.confirm(`คุณต้องการลบข้อมูลของ ${name} หรือไม่?`)) {
      try {
        await applicantApi.delete(id);
        await loadApplicants();
      } catch (err) {
        alert("เกิดข้อผิดพลาดในการลบข้อมูล");
        console.error("Error deleting applicant:", err);
      }
    }
  };

  const getStatusBadge = (status?: string) => {
    switch (status) {
      case "ผ่านการทดสอบ":
        return (
          <span className="inline-flex items-center px-3 py-1 text-xs font-bold bg-gradient-to-r from-green-400 to-green-600 text-white rounded-full shadow-sm">
            <span className="mr-1">✅</span>
            ผ่าน
          </span>
        );
      case "ไม่ผ่านการทดสอบ":
        return (
          <span className="inline-flex items-center px-3 py-1 text-xs font-bold bg-gradient-to-r from-red-400 to-red-600 text-white rounded-full shadow-sm">
            <span className="mr-1">❌</span>
            ไม่ผ่าน
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-3 py-1 text-xs font-bold bg-gradient-to-r from-yellow-400 to-orange-500 text-white rounded-full shadow-sm">
            <span className="mr-1">⏳</span>
            รอพิจารณา
          </span>
        );
    }
  };

  const getTestStatusBadge = (status?: string) => {
    switch (status) {
      case "ผ่าน":
        return (
          <div className="flex items-center justify-center">
            <span className="bg-green-100 text-green-800 p-2 rounded-full">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                  clipRule="evenodd"
                />
              </svg>
            </span>
          </div>
        );
      case "ไม่ผ่าน":
        return (
          <div className="flex items-center justify-center">
            <span className="bg-red-100 text-red-800 p-2 rounded-full">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                  clipRule="evenodd"
                />
              </svg>
            </span>
          </div>
        );
      default:
        return (
          <div className="flex items-center justify-center">
            <span className="bg-gray-100 text-gray-500 p-2 rounded-full">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-3a1 1 0 00-.867.5 1 1 0 11-1.731-1A3 3 0 0113 8a3.001 3.001 0 01-2 2.83V11a1 1 0 11-2 0v-1a1 1 0 011-1 1 1 0 100-2zm0 8a1 1 0 100-2 1 1 0 000 2z"
                  clipRule="evenodd"
                />
              </svg>
            </span>
          </div>
        );
    }
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex justify-center items-center h-32">
          <div className="text-gray-500">กำลังโหลดข้อมูล...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="text-center text-red-600">{error}</div>
        <button
          onClick={loadApplicants}
          className="mt-4 mx-auto block bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
        >
          ลองใหม่
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100">
      <div className="bg-gradient-to-r from-gray-50 to-gray-100 p-6 border-b border-gray-200 rounded-t-xl">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-800 flex items-center">
              <span className="bg-blue-100 p-2 rounded-lg mr-3">👥</span>
              รายชื่อผู้สมัคร
            </h2>
            <p className="text-gray-600 mt-1">
              จัดการข้อมูลผู้สมัครสอบใบอนุญาตขับขี่
            </p>
          </div>
          <div className="bg-blue-50 px-4 py-2 rounded-lg border border-blue-200">
            <div className="text-sm text-blue-600 font-medium">ทั้งหมด</div>
            <div className="text-2xl font-bold text-blue-800">
              {filteredApplicants.length}
            </div>
            <div className="text-xs text-blue-500">คน</div>
          </div>
        </div>

        <div className="relative">
          <input
            type="text"
            placeholder="🔍 ค้นหาด้วยชื่อหรือนามสกุล..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-5 py-3 pl-12 border border-gray-300 rounded-xl focus:outline-none focus:ring-3 focus:ring-blue-500 focus:border-blue-500 bg-white shadow-sm transition-all duration-200"
          />
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <svg
              className="h-5 w-5 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gradient-to-r from-gray-100 to-gray-200">
            <tr>
              <th className="px-6 py-4 text-left text-sm font-bold text-gray-700 uppercase tracking-wider">
                <div className="flex items-center">
                  <span className="mr-2">👤</span>
                  ผู้สมัคร
                </div>
              </th>
              <th className="px-6 py-4 text-center text-sm font-bold text-gray-700 uppercase tracking-wider">
                <div className="flex items-center justify-center">
                  <span className="mr-2">🏥</span>
                  ร่างกาย
                </div>
              </th>
              <th className="px-6 py-4 text-center text-sm font-bold text-gray-700 uppercase tracking-wider">
                <div className="flex items-center justify-center">
                  <span className="mr-2">📚</span>
                  ทฤษฎี
                </div>
              </th>
              <th className="px-6 py-4 text-center text-sm font-bold text-gray-700 uppercase tracking-wider">
                <div className="flex items-center justify-center">
                  <span className="mr-2">🚗</span>
                  ปฏิบัติ
                </div>
              </th>
              <th className="px-6 py-4 text-center text-sm font-bold text-gray-700 uppercase tracking-wider">
                <div className="flex items-center justify-center">
                  <span className="mr-2">📊</span>
                  สถานะ
                </div>
              </th>
              <th className="px-6 py-4 text-center text-sm font-bold text-gray-700 uppercase tracking-wider">
                <div className="flex items-center justify-center">
                  <span className="mr-2">⚙️</span>
                  จัดการ
                </div>
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-100">
            {filteredApplicants.map((applicant, index) => (
              <tr
                key={applicant.id}
                className="hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 transition-all duration-200"
              >
                <td className="px-6 py-5 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 h-10 w-10">
                      <div className="h-10 w-10 rounded-full bg-gradient-to-r from-blue-400 to-blue-600 flex items-center justify-center text-white font-bold">
                        {index + 1}
                      </div>
                    </div>
                    <div className="ml-4">
                      <div className="text-sm font-bold text-gray-900">
                        {applicant.first_name} {applicant.last_name}
                      </div>
                      <div className="text-sm text-gray-500 flex items-center">
                        <span className="mr-1">🆔</span>
                        ID: {applicant.id}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-center">
                  {getTestStatusBadge(applicant.physical_result)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-center">
                  {getTestStatusBadge(applicant.theory_result)}
                  {applicant.total_score && (
                    <div className="text-xs text-gray-500">
                      {applicant.total_score}/150
                    </div>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-center">
                  {getTestStatusBadge(applicant.practical_result)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-center">
                  {getStatusBadge(applicant.overall_status)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-center">
                  <div className="flex justify-center space-x-2">
                    <button
                      onClick={() => onViewTests(applicant)}
                      className="inline-flex items-center px-3 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded-lg hover:bg-blue-200 hover:text-blue-800 transition-all duration-200 transform hover:scale-105"
                    >
                      <span className="mr-1">📝</span>
                      ทดสอบ
                    </button>
                    <button
                      onClick={() => onEdit(applicant)}
                      className="inline-flex items-center px-3 py-1 bg-yellow-100 text-yellow-700 text-xs font-medium rounded-lg hover:bg-yellow-200 hover:text-yellow-800 transition-all duration-200 transform hover:scale-105"
                    >
                      <span className="mr-1">✏️</span>
                      แก้ไข
                    </button>
                    <button
                      onClick={() =>
                        handleDelete(
                          applicant.id,
                          `${applicant.first_name} ${applicant.last_name}`
                        )
                      }
                      className="inline-flex items-center px-3 py-1 bg-red-100 text-red-700 text-xs font-medium rounded-lg hover:bg-red-200 hover:text-red-800 transition-all duration-200 transform hover:scale-105"
                    >
                      <span className="mr-1">🗑️</span>
                      ลบ
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filteredApplicants.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            {searchTerm ? "ไม่พบผู้สมัครที่ค้นหา" : "ยังไม่มีข้อมูลผู้สมัคร"}
          </div>
        )}
      </div>
    </div>
  );
};

export default ApplicantList;
