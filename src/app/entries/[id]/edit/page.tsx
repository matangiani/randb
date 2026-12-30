"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Header from "@/components/Header";
import Sidebar from "@/components/Sidebar";
import PhotoUploader from "@/components/PhotoUploader";
import { ArrowLeft, Save, AlertCircle, CheckCircle } from "lucide-react";

const CATEGORIES = [
  "OC",
  "BC-A",
  "BC-B",
  "BC-C",
  "BC-D",
  "BC-E",
  "SC",
  "ST",
  "EWS",
  "Other",
];

export default function EditEntryPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [formData, setFormData] = useState({
    candidate_id: "",
    name: "",
    father_name: "",
    post_applied_for: "",
    department: "",
    application_no: "",
    hall_ticket_no: "",
    date_of_application: "",
    examination: "",
    category: "OC",
    photo: "",
  });

  const [fetching, setFetching] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (data?.user?.role !== "admin") {
          router.replace(`/entries/${id}`);
        }
      })
      .catch(() => {});
  }, [id, router]);

  useEffect(() => {
    if (!id) return;
    fetch(`/api/entries/${id}`, { cache: "no-store" })
      .then((res) => {
        if (!res.ok) throw new Error("Entry not found");
        return res.json();
      })
      .then((data) => {
        setFormData({
          candidate_id: data.candidate_id || "",
          name: data.name || "",
          father_name: data.father_name || "",
          post_applied_for: data.post_applied_for || "",
          department: data.department || "",
          application_no: data.application_no || "",
          hall_ticket_no: data.hall_ticket_no || "",
          date_of_application: data.date_of_application || "",
          examination: data.examination || "",
          category: data.category || "OC",
          photo: data.photo || "",
        });
      })
      .catch((err) => {
        setError(err.message || "Failed to load entry details.");
      })
      .finally(() => {
        setFetching(false);
      });
  }, [id]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePhotoChange = (base64: string) => {
    setFormData({ ...formData, photo: base64 });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!formData.name.trim()) {
      setError("Name is required.");
      return;
    }
    if (!formData.post_applied_for.trim()) {
      setError("Post Applied For is required.");
      return;
    }

    try {
      setLoading(true);
      const res = await fetch(`/api/entries/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to update entry.");
        return;
      }

      setSuccess(true);
      setTimeout(() => {
        router.push(`/entries/${id}`);
      }, 700);
    } catch {
      setError("An unexpected error occurred while updating.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Header />

      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 flex-1 flex flex-col md:flex-row gap-6">
        <Sidebar activeItem="Personal Details" />

        <main className="flex-1 min-w-0 max-w-3xl">
          {/* Navigation Breadcrumb */}
          <div className="mb-6 flex items-center justify-between">
            <Link
              href={`/entries/${id}`}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600 hover:text-primary transition"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Profile Details</span>
            </Link>
          </div>

          {/* Card Header */}
          <div className="border-b border-gray-200 pb-4 mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              Edit Application Entry
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Update candidate application information.
            </p>
          </div>

          {error && (
            <div className="mb-6 p-3 bg-red-50 border-l-4 border-red-500 rounded-r text-sm text-red-700 flex items-start gap-2.5">
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="mb-6 p-3 bg-green-50 border-l-4 border-green-500 rounded-r text-sm text-green-700 flex items-start gap-2.5">
              <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <span>Entry updated successfully! Returning to profile...</span>
            </div>
          )}

          {fetching ? (
            <div className="py-20 text-center text-gray-500">
              <div className="inline-block animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mb-3"></div>
              <p className="text-sm">Loading entry records...</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {/* Candidate ID */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                    Candidate ID
                  </label>
                  <input
                    type="text"
                    name="candidate_id"
                    value={formData.candidate_id}
                    onChange={handleChange}
                    placeholder="e.g. CAND-2026-081"
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-lg text-sm text-gray-900 focus:bg-white focus:border-primary focus:ring-1 focus:ring-primary outline-none transition"
                  />
                </div>

                {/* 1. Name */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                    Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g. K. V. Ramanjaneyulu"
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-lg text-sm text-gray-900 focus:bg-white focus:border-primary focus:ring-1 focus:ring-primary outline-none transition"
                  />
                </div>

                {/* 2. Father Name */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                    Father Name
                  </label>
                  <input
                    type="text"
                    name="father_name"
                    value={formData.father_name}
                    onChange={handleChange}
                    placeholder="e.g. K. Somasekhar"
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-lg text-sm text-gray-900 focus:bg-white focus:border-primary focus:ring-1 focus:ring-primary outline-none transition"
                  />
                </div>

                {/* 3. Post Applied For */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                    Post Applied For <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="post_applied_for"
                    required
                    value={formData.post_applied_for}
                    onChange={handleChange}
                    placeholder="e.g. Assistant Executive Engineer / Deputy EE / AE"
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-lg text-sm text-gray-900 focus:bg-white focus:border-primary focus:ring-1 focus:ring-primary outline-none transition"
                  />
                </div>

                {/* 4. Department */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                    Department
                  </label>
                  <input
                    type="text"
                    name="department"
                    value={formData.department}
                    onChange={handleChange}
                    placeholder="e.g. Roads and Buildings Department"
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-lg text-sm text-gray-900 focus:bg-white focus:border-primary focus:ring-1 focus:ring-primary outline-none transition"
                  />
                </div>

                {/* 5. Application No */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                    Application No
                  </label>
                  <input
                    type="text"
                    name="application_no"
                    value={formData.application_no}
                    onChange={handleChange}
                    placeholder="e.g. APRB2026-98124"
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-lg text-sm text-gray-900 focus:bg-white focus:border-primary focus:ring-1 focus:ring-primary outline-none transition"
                  />
                </div>

                {/* 6. Hall Ticket No */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                    Hall Ticket No
                  </label>
                  <input
                    type="text"
                    name="hall_ticket_no"
                    value={formData.hall_ticket_no}
                    onChange={handleChange}
                    placeholder="e.g. HT-202684910"
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-lg text-sm text-gray-900 focus:bg-white focus:border-primary focus:ring-1 focus:ring-primary outline-none transition"
                  />
                </div>

                {/* 7. Date of Application */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                    Date of Application
                  </label>
                  <input
                    type="date"
                    name="date_of_application"
                    value={formData.date_of_application}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-lg text-sm text-gray-900 focus:bg-white focus:border-primary focus:ring-1 focus:ring-primary outline-none transition"
                  />
                </div>

                {/* 8. Examination */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                    Examination
                  </label>
                  <input
                    type="text"
                    name="examination"
                    value={formData.examination}
                    onChange={handleChange}
                    placeholder="e.g. AP R&B Recruitment 2026"
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-lg text-sm text-gray-900 focus:bg-white focus:border-primary focus:ring-1 focus:ring-primary outline-none transition"
                  />
                </div>

                {/* 9. Category */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                    Category
                  </label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-lg text-sm text-gray-900 focus:bg-white focus:border-primary focus:ring-1 focus:ring-primary outline-none transition"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                {/* 10. Photo */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                    Photo (Auto-compressed to acceptable size)
                  </label>
                  <PhotoUploader
                    value={formData.photo}
                    onChange={handlePhotoChange}
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="pt-6 border-t border-gray-200 flex items-center justify-end gap-3">
                <Link
                  href={`/entries/${id}`}
                  className="px-5 py-2.5 border border-gray-300 text-gray-700 hover:bg-gray-50 font-medium rounded-lg text-sm transition"
                >
                  Cancel
                </Link>
                <button
                  type="submit"
                  disabled={loading || success}
                  className="inline-flex items-center gap-2 px-6 py-2.5 bg-primary hover:bg-primary-hover text-white font-semibold rounded-lg text-sm shadow hover:shadow-md transition disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  <span>{loading ? "Updating Record..." : "Update Entry"}</span>
                </button>
              </div>
            </form>
          )}
        </main>
      </div>
    </div>
  );
}
