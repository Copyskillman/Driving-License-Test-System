import React, { useState, useEffect } from "react";
import type {
  ApplicantDetail,
  PhysicalTest,
  TheoryTest,
  PracticalTest,
} from "../types/index";
import { applicantApi } from "../services/api";

interface TestResultsProps {
  applicant: ApplicantDetail;
  onClose: () => void;
  onUpdate: () => void;
}

const TestResults: React.FC<TestResultsProps> = ({
  applicant,
  onClose,
  onUpdate,
}) => {
  const [activeTab, setActiveTab] = useState<
    "physical" | "theory" | "practical"
  >("physical");
  const [isLoading, setIsLoading] = useState(false);
  const [applicantData, setApplicantData] =
    useState<ApplicantDetail>(applicant);

  // Physical test state
  const [physicalTest, setPhysicalTest] = useState<PhysicalTest>({
    color_blind_test: applicantData.color_blind_test || false,
    long_sight_test: applicantData.long_sight_test || false,
    astigmatism_test: applicantData.astigmatism_test || false,
    reflex_test: applicantData.reflex_test || false,
  });

  // Theory test state
  const [theoryTest, setTheoryTest] = useState<TheoryTest>({
    traffic_signs_score: applicantData.traffic_signs_score || 0,
    road_lines_score: applicantData.road_lines_score || 0,
    right_of_way_score: applicantData.right_of_way_score || 0,
  });

  // Practical test state
  const [practicalTest, setPracticalTest] = useState<PracticalTest>({
    result: applicantData.practical_result || "รอตรวจ",
  });

  useEffect(() => {
    const loadApplicantData = async () => {
      try {
        const data = await applicantApi.getById(applicant.id);
        if (data) {
          setApplicantData(data);
          setPhysicalTest({
            color_blind_test: data.color_blind_test || false,
            long_sight_test: data.long_sight_test || false,
            astigmatism_test: data.astigmatism_test || false,
            reflex_test: data.reflex_test || false,
          });
          setTheoryTest({
            traffic_signs_score: data.traffic_signs_score || 0,
            road_lines_score: data.road_lines_score || 0,
            right_of_way_score: data.right_of_way_score || 0,
          });
          setPracticalTest({
            result: data.practical_result || "รอตรวจ",
          });
        }
      } catch (error) {
        console.error("Error loading applicant data:", error);
      }
    };

    loadApplicantData();
  }, [applicant.id]);

  const handlePhysicalTestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await applicantApi.savePhysicalTest(applicant.id, physicalTest);
      alert("บันทึกผลทดสอบร่างกายสำเร็จ");
      onUpdate();
    } catch (error) {
      alert("เกิดข้อผิดพลาดในการบันทึกผลทดสอบร่างกาย");
      console.error("Error saving physical test:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTheoryTestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await applicantApi.saveTheoryTest(applicant.id, theoryTest);
      alert("บันทึกผลทดสอบทฤษฎีสำเร็จ");
      onUpdate();
    } catch (error) {
      alert("เกิดข้อผิดพลาดในการบันทึกผลทดสอบทฤษฎี");
      console.error("Error saving theory test:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePracticalTestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await applicantApi.savePracticalTest(applicant.id, practicalTest);
      alert("บันทึกผลทดสอบปฏิบัติสำเร็จ");
      onUpdate();
    } catch (error) {
      alert("เกิดข้อผิดพลาดในการบันทึกผลทดสอบปฏิบัติ");
      console.error("Error saving practical test:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const calculatePhysicalResult = () => {
    const passedTests = Object.values(physicalTest).filter(
      (test) => test === true
    ).length;
    return passedTests >= 3 ? "ผ่าน" : "ไม่ผ่าน";
  };

  const calculateTheoryResult = () => {
    const totalScore =
      theoryTest.traffic_signs_score +
      theoryTest.road_lines_score +
      theoryTest.right_of_way_score;
    const percentage = (totalScore / 150) * 100;
    return percentage > 80 ? "ผ่าน" : "ไม่ผ่าน";
  };

  const getTotalTheoryScore = () => {
    return (
      theoryTest.traffic_signs_score +
      theoryTest.road_lines_score +
      theoryTest.right_of_way_score
    );
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold text-gray-800">
              ผลการทดสอบ - {applicantData.first_name} {applicantData.last_name}
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            <button
              onClick={() => setActiveTab("physical")}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === "physical"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              ทดสอบร่างกาย
            </button>
            <button
              onClick={() => setActiveTab("theory")}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === "theory"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              ทดสอบทฤษฎี
            </button>
            <button
              onClick={() => setActiveTab("practical")}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === "practical"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              ทดสอบปฏิบัติ
            </button>
          </nav>
        </div>

        <div className="p-6">
          {/* Physical Test Tab */}
          {activeTab === "physical" && (
            <form onSubmit={handlePhysicalTestSubmit} className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                การทดสอบร่างกาย
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    checked={physicalTest.color_blind_test}
                    onChange={(e) =>
                      setPhysicalTest((prev) => ({
                        ...prev,
                        color_blind_test: e.target.checked,
                      }))
                    }
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">ทดสอบตาบอดสี</span>
                </label>

                <label className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    checked={physicalTest.long_sight_test}
                    onChange={(e) =>
                      setPhysicalTest((prev) => ({
                        ...prev,
                        long_sight_test: e.target.checked,
                      }))
                    }
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">ทดสอบสายตายาว</span>
                </label>

                <label className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    checked={physicalTest.astigmatism_test}
                    onChange={(e) =>
                      setPhysicalTest((prev) => ({
                        ...prev,
                        astigmatism_test: e.target.checked,
                      }))
                    }
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">ทดสอบตาเอียง</span>
                </label>

                <label className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    checked={physicalTest.reflex_test}
                    onChange={(e) =>
                      setPhysicalTest((prev) => ({
                        ...prev,
                        reflex_test: e.target.checked,
                      }))
                    }
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">ทดสอบการตอบสนอง</span>
                </label>
              </div>

              <div className="mt-6 p-4 bg-gray-50 rounded-md">
                <div className="text-sm text-gray-600">
                  ผลการทดสอบ:{" "}
                  <span
                    className={`font-semibold ${
                      calculatePhysicalResult() === "ผ่าน"
                        ? "text-green-600"
                        : "text-red-600"
                    }`}
                  >
                    {calculatePhysicalResult()}
                  </span>
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  (ต้องผ่านอย่างน้อย 3 ใน 4 รายการ)
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
              >
                {isLoading ? "กำลังบันทึก..." : "บันทึกผลทดสอบร่างกาย"}
              </button>
            </form>
          )}

          {/* Theory Test Tab */}
          {activeTab === "theory" && (
            <form onSubmit={handleTheoryTestSubmit} className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                การทดสอบทฤษฎี
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    คะแนนป้ายจราจร (0-50)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="50"
                    value={theoryTest.traffic_signs_score}
                    onChange={(e) =>
                      setTheoryTest((prev) => ({
                        ...prev,
                        traffic_signs_score: parseInt(e.target.value) || 0,
                      }))
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    คะแนนเส้นจราจร (0-50)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="50"
                    value={theoryTest.road_lines_score}
                    onChange={(e) =>
                      setTheoryTest((prev) => ({
                        ...prev,
                        road_lines_score: parseInt(e.target.value) || 0,
                      }))
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    คะแนนสิทธิทาง (0-50)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="50"
                    value={theoryTest.right_of_way_score}
                    onChange={(e) =>
                      setTheoryTest((prev) => ({
                        ...prev,
                        right_of_way_score: parseInt(e.target.value) || 0,
                      }))
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="mt-6 p-4 bg-gray-50 rounded-md">
                <div className="text-sm text-gray-600">
                  คะแนนรวม:{" "}
                  <span className="font-semibold">
                    {getTotalTheoryScore()}/150
                  </span>
                </div>
                <div className="text-sm text-gray-600">
                  เปอร์เซ็นต์:{" "}
                  <span className="font-semibold">
                    {((getTotalTheoryScore() / 150) * 100).toFixed(1)}%
                  </span>
                </div>
                <div className="text-sm text-gray-600">
                  ผลการทดสอบ:{" "}
                  <span
                    className={`font-semibold ${
                      calculateTheoryResult() === "ผ่าน"
                        ? "text-green-600"
                        : "text-red-600"
                    }`}
                  >
                    {calculateTheoryResult()}
                  </span>
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  (ต้องได้คะแนนมากกว่า 80%)
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
              >
                {isLoading ? "กำลังบันทึก..." : "บันทึกผลทดสอบทฤษฎี"}
              </button>
            </form>
          )}

          {/* Practical Test Tab */}
          {activeTab === "practical" && (
            <form onSubmit={handlePracticalTestSubmit} className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                การทดสอบปฏิบัติ
              </h3>

              <div className="space-y-3">
                <label className="flex items-center space-x-3">
                  <input
                    type="radio"
                    name="practical_result"
                    value="ผ่าน"
                    checked={practicalTest.result === "ผ่าน"}
                    onChange={(e) =>
                      setPracticalTest({ result: e.target.value as any })
                    }
                    className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">ผ่าน</span>
                </label>

                <label className="flex items-center space-x-3">
                  <input
                    type="radio"
                    name="practical_result"
                    value="ไม่ผ่าน"
                    checked={practicalTest.result === "ไม่ผ่าน"}
                    onChange={(e) =>
                      setPracticalTest({ result: e.target.value as any })
                    }
                    className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">ไม่ผ่าน</span>
                </label>

                <label className="flex items-center space-x-3">
                  <input
                    type="radio"
                    name="practical_result"
                    value="รอตรวจ"
                    checked={practicalTest.result === "รอตรวจ"}
                    onChange={(e) =>
                      setPracticalTest({ result: e.target.value as unknown })
                    }
                    className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">รอตรวจ</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
              >
                {isLoading ? "กำลังบันทึก..." : "บันทึกผลทดสอบปฏิบัติ"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default TestResults;
