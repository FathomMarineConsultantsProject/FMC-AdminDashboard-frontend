import UserCertificates from '@/features/certificates/UserCertificates';
import React, { useState, useEffect } from 'react';
import {
  getCertificateOptions,
  generateUserCertificate,
} from '../features/certificates/api';

interface DropdownOption {
  id: string;
  title: string;
  type: string;
}

const Certificates = () => {
  // --- Modal & Form State ---
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [message, setMessage] = useState<{
    text: string;
    type: 'success' | 'error';
  } | null>(null);

  // Course only
  const [formData, setFormData] = useState({
    type: 'course',
    id: '',
  });

  // Keep only courses for this page
  const [courses, setCourses] = useState<DropdownOption[]>([]);
  const [isLoadingOptions, setIsLoadingOptions] = useState(false);

  // Fetch courses when the modal opens
  useEffect(() => {
    if (isModalOpen && courses.length === 0) {
      const fetchOptions = async () => {
        setIsLoadingOptions(true);

        try {
          const data = await getCertificateOptions();

          setCourses(data.courses || []);
        } catch (error) {
          console.error('Failed to fetch courses', error);

          setMessage({
            text: 'Failed to load courses. Please try again.',
            type: 'error',
          });
        } finally {
          setIsLoadingOptions(false);
        }
      };

      fetchOptions();
    }
  }, [isModalOpen, courses.length]);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.id) {
      setMessage({
        text: 'Please select a course.',
        type: 'error',
      });
      return;
    }

    setIsGenerating(true);
    setMessage(null);

    try {
      // Always generate a COURSE certificate
      await generateUserCertificate('course', formData.id);

      setMessage({
        text: 'Success! Certificate generated.',
        type: 'success',
      });

      setTimeout(() => {
        setIsModalOpen(false);
        setMessage(null);

        setFormData({
          type: 'course',
          id: '',
        });
      }, 1500);
    } catch (error) {
      const err = error as {
        message?: string;
        error?: string;
        details?: string;
      };

      setMessage({
        text:
          err?.message ||
          err?.error ||
          err?.details ||
          'Failed to generate certificate.',
        type: 'error',
      });
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-10 font-sans relative">

      {/* Header Section */}
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">
            Certificate Management
          </h1>

          <h3 className="text-lg text-slate-500 mt-2">
            Manage your maritime training & courses certificates
          </h3>
        </div>

        {/* Buttons Group */}
        <div className="flex items-center gap-3 shrink-0">
          {/* Generate Certificate Button */}
          <button
            onClick={() => setIsModalOpen(true)}
            className="px-6 py-2.5 bg-emerald-600 text-white font-bold rounded-lg shadow-sm hover:bg-emerald-500 transition-colors flex items-center gap-2"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>

            Generate Certificate
          </button>
        </div>
      </div>

      {/* Certificate Table */}
      <div className="bg-transparent">
        <UserCertificates />
      </div>

      {/* Generate Certificate Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden">

            {/* Modal Header */}
            <div className="bg-slate-900 px-6 py-4 flex justify-between items-center text-white">
              <h3 className="font-bold text-lg">
                Generate Certificate
              </h3>

              <button
                onClick={() => {
                  setIsModalOpen(false);
                  setMessage(null);
                  setFormData({
                    type: 'course',
                    id: '',
                  });
                }}
                className="text-slate-400 hover:text-white transition-colors"
              >
                ✕
              </button>
            </div>

            {/* Form */}
            <form
              onSubmit={handleGenerate}
              className="p-6 space-y-5"
            >

              {/* Message */}
              {message && (
                <div
                  className={`p-3 rounded-lg text-sm font-bold ${
                    message.type === 'success'
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-red-50 text-red-700 border border-red-200'
                  }`}
                >
                  {message.text}
                </div>
              )}

              {/* Course Dropdown */}
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">
                  Select Course
                </label>

                <select
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-emerald-500 disabled:opacity-50 cursor-pointer"
                  value={formData.id}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      id: e.target.value,
                    }))
                  }
                  required
                  disabled={isLoadingOptions}
                >
                  <option value="" disabled>
                    {isLoadingOptions
                      ? 'Loading courses...'
                      : 'Select a course...'}
                  </option>

                  {courses.map((course) => (
                    <option
                      key={course.id}
                      value={course.id}
                    >
                      {course.title}
                    </option>
                  ))}
                </select>
              </div>

              {/* Generate Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isGenerating || !formData.id}
                  className="w-full py-3 bg-emerald-600 text-white font-bold rounded-lg hover:bg-emerald-500 disabled:opacity-50 transition-colors"
                >
                  {isGenerating
                    ? 'Generating...'
                    : 'Generate Now'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Certificates;