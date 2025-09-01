import React, { useState } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Link,
  useLocation,
} from "react-router-dom";
import ApplicantForm from "./components/ApplicantForm";
import ApplicantList from "./components/ApplicantList";
import TestResults from "./components/TestResults";
import Reports from "./components/Reports";
import type { Applicant, ApplicantDetail } from "./types/index";
import { applicantApi } from "./services/api";

const Navigation: React.FC = () => {
  const location = useLocation();

  const navItems = [
    { path: "/", label: "รายชื่อผู้สมัคร", icon: "👥" },
    { path: "/add", label: "เพิ่มผู้สมัคร", icon: "➕" },
    { path: "/reports", label: "รายงาน", icon: "📊" },
  ];

  return (
    <nav className="bg-gradient-to-r from-blue-600 to-blue-800 text-white shadow-xl">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center h-20">
          <div className="flex items-center space-x-3">
            <div className="bg-white bg-opacity-20 p-2 rounded-lg">
              <span className="text-3xl">🚗</span>
            </div>
            <div>
              <h1 className="text-xl font-bold">
                ระบบบันทึกผลการทดสอบขอใบอนุญาตขับขี่
              </h1>
              <p className="text-blue-100 text-sm">
                Thai Driving License Test System
              </p>
            </div>
          </div>
          <div className="flex space-x-2">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  location.pathname === item.path
                    ? "bg-white bg-opacity-20 text-white shadow-lg transform scale-105"
                    : "text-blue-100 hover:bg-white hover:bg-opacity-10 hover:text-white hover:transform hover:scale-105"
                }`}
              >
                <span className="text-lg">{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
};

const HomePage: React.FC = () => {
  const [selectedApplicant, setSelectedApplicant] = useState<Applicant | null>(
    null
  );
  const [showTestResults, setShowTestResults] =
    useState<ApplicantDetail | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleEdit = (applicant: Applicant) => {
    setSelectedApplicant(applicant);
  };

  const handleViewTests = async (applicant: Applicant) => {
    try {
      const detailedApplicant = await applicantApi.getById(applicant.id);
      if (detailedApplicant) {
        setShowTestResults(detailedApplicant);
      }
    } catch (error) {
      alert("เกิดข้อผิดพลาดในการโหลดข้อมูลผู้สมัคร");
      console.error("Error loading applicant details:", error);
    }
  };

  const handleFormSubmit = async (data: {
    first_name: string;
    last_name: string;
  }) => {
    try {
      if (selectedApplicant) {
        await applicantApi.update(selectedApplicant.id, data);
        alert("แก้ไขข้อมูลผู้สมัครสำเร็จ");
      } else {
        await applicantApi.create(data);
        alert("เพิ่มผู้สมัครสำเร็จ");
      }
      setSelectedApplicant(null);
      setRefreshTrigger((prev) => prev + 1);
    } catch (error) {
      alert("เกิดข้อผิดพลาดในการบันทึกข้อมูล");
      console.error("Error saving applicant:", error);
    }
  };

  const handleTestUpdate = () => {
    setShowTestResults(null);
    setRefreshTrigger((prev) => prev + 1);
  };

  return (
    <div className="space-y-6">
      {selectedApplicant && (
        <ApplicantForm
          applicant={selectedApplicant}
          onSubmit={handleFormSubmit}
          onCancel={() => setSelectedApplicant(null)}
        />
      )}

      <ApplicantList
        onEdit={handleEdit}
        onViewTests={handleViewTests}
        refreshTrigger={refreshTrigger}
      />

      {showTestResults && (
        <TestResults
          applicant={showTestResults}
          onClose={() => setShowTestResults(null)}
          onUpdate={handleTestUpdate}
        />
      )}
    </div>
  );
};

const AddApplicantPage: React.FC = () => {
  const handleFormSubmit = async (data: {
    first_name: string;
    last_name: string;
  }) => {
    try {
      await applicantApi.create(data);
      alert("เพิ่มผู้สมัครสำเร็จ");
      // Reset form by re-rendering
      window.location.reload();
    } catch (error) {
      alert("เกิดข้อผิดพลาดในการเพิ่มผู้สมัคร");
      console.error("Error creating applicant:", error);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <ApplicantForm
        onSubmit={handleFormSubmit}
        onCancel={() => window.history.back()}
      />
    </div>
  );
};

const App: React.FC = () => {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <main className="max-w-7xl mx-auto py-6 px-4">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/add" element={<AddApplicantPage />} />
            <Route path="/reports" element={<Reports />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
};

export default App;
