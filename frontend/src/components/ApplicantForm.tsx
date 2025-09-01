import React, { useState, useEffect } from "react";
import type { Applicant } from "../types/index";

interface ApplicantFormProps {
  applicant?: Applicant | null;
  onSubmit: (data: { first_name: string; last_name: string }) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

const ApplicantForm: React.FC<ApplicantFormProps> = ({
  applicant,
  onSubmit,
  onCancel,
  isLoading = false,
}) => {
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
  });

  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    if (applicant) {
      setFormData({
        first_name: applicant.first_name,
        last_name: applicant.last_name,
      });
    }
  }, [applicant]);

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    if (!formData.first_name.trim()) {
      newErrors.first_name = "กรุณาระบุชื่อ";
    }

    if (!formData.last_name.trim()) {
      newErrors.last_name = "กรุณาระบุนามสกุล";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (validateForm()) {
      onSubmit(formData);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-xl border border-gray-100 p-8">
      <div className="text-center mb-8">
        <div className="bg-gradient-to-r from-blue-100 to-indigo-100 p-4 rounded-full w-20 h-20 mx-auto mb-4 flex items-center justify-center">
          <span className="text-3xl">{applicant ? "✏️" : "➕"}</span>
        </div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">
          {applicant ? "แก้ไขข้อมูลผู้สมัคร" : "เพิ่มผู้สมัครใหม่"}
        </h2>
        <p className="text-gray-600">
          {applicant
            ? "อัปเดตข้อมูลผู้สมัครสอบใบอนุญาตขับขี่"
            : "เพิ่มผู้สมัครสอบใบอนุญาตขับขี่ใหม่"}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label
              htmlFor="first_name"
              className="block text-sm font-bold text-gray-700 mb-2 flex items-center"
            >
              <span className="mr-2">👤</span>
              ชื่อ *
            </label>
            <input
              type="text"
              id="first_name"
              name="first_name"
              value={formData.first_name}
              onChange={handleChange}
              className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-3 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 ${
                errors.first_name
                  ? "border-red-500 bg-red-50"
                  : "border-gray-300 hover:border-gray-400"
              }`}
              placeholder="ระบุชื่อ"
              disabled={isLoading}
            />
            {errors.first_name && (
              <p className="text-red-500 text-sm mt-2 flex items-center">
                <span className="mr-1">⚠️</span>
                {errors.first_name}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="last_name"
              className="block text-sm font-bold text-gray-700 mb-2 flex items-center"
            >
              <span className="mr-2">👤</span>
              นามสกุล *
            </label>
            <input
              type="text"
              id="last_name"
              name="last_name"
              value={formData.last_name}
              onChange={handleChange}
              className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-3 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 ${
                errors.last_name
                  ? "border-red-500 bg-red-50"
                  : "border-gray-300 hover:border-gray-400"
              }`}
              placeholder="ระบุนามสกุล"
              disabled={isLoading}
            />
            {errors.last_name && (
              <p className="text-red-500 text-sm mt-2 flex items-center">
                <span className="mr-1">⚠️</span>
                {errors.last_name}
              </p>
            )}
          </div>
        </div>

        <div className="flex gap-3 pt-4">
          <button
            type="submit"
            disabled={isLoading}
            className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading
              ? "กำลังบันทึก..."
              : applicant
              ? "บันทึกการแก้ไข"
              : "เพิ่มผู้สมัคร"}
          </button>
          <button
            type="button"
            onClick={onCancel}
            disabled={isLoading}
            className="flex-1 bg-gray-500 text-white py-2 px-4 rounded-md hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            ยกเลิก
          </button>
        </div>
      </form>
    </div>
  );
};

export default ApplicantForm;
