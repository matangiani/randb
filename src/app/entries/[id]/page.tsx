import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import Header from "@/components/Header";
import Sidebar from "@/components/Sidebar";
import DeleteEntryButton from "@/components/DeleteEntryButton";
import EditableVerificationSections from "@/components/EditableVerificationSections";
import EditableVerifiedBadge from "@/components/EditableVerifiedBadge";
import EditableCurrentStatusCard from "@/components/EditableCurrentStatusCard";
import { formatDate } from "@/lib/utils";
import {
  ArrowLeft,
  Edit3,
  User,
  Clock,
  Search,
  CheckCircle2,
  FileText,
} from "lucide-react";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function DisplayEntryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  const { id } = await params;
  const entry = await db.getEntryById(id);

  if (!entry) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-[#f4f7fa] flex flex-col">
      <Header currentUser={session} />

      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 flex-1 flex flex-col md:flex-row gap-6">
        <Sidebar activeItem="Personal Details" />

        <main className="flex-1 min-w-0 space-y-5">
          {/* Breadcrumb and Action Bar */}
          <div className="flex items-center justify-between">
            <Link
              href="/entries"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600 hover:text-primary transition"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Saved Entries</span>
            </Link>

            {session.role === "admin" && (
              <div className="flex items-center gap-2">
                <Link
                  href={`/entries/${id}/edit`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-primary hover:bg-primary-hover text-white text-xs sm:text-sm font-semibold rounded-lg shadow-xs transition"
                >
                  <Edit3 className="w-4 h-4" />
                  <span>Edit Record</span>
                </Link>
                <DeleteEntryButton
                  id={entry.id}
                  name={entry.name}
                  candidateId={entry.candidate_id}
                />
              </div>
            )}
          </div>

          {/* Section 1: Candidate Profile Header Bar */}
          <div className="bg-white border border-gray-200 rounded-lg px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 shadow-xs">
            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-gray-600" />
              <h2 className="text-sm font-bold text-gray-800">
                Candidate Profile
              </h2>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <span className="text-gray-700 font-medium">
                Profile ID :{" "}
                <span className="font-mono font-bold text-gray-900">
                  {entry.candidate_id || "APRB-2026-000782"}
                </span>
              </span>
              <EditableVerifiedBadge entryId={entry.id} />
            </div>
          </div>

          {/* Section 2: Top Grid (Circled Candidate Details + Current Status) */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* The CIRCLED PART: Dynamically derived from the database */}
            <div className="lg:col-span-2 bg-white border border-gray-200 rounded-lg p-5 shadow-xs">
              <div className="flex flex-col sm:flex-row gap-5 items-start">
                {/* Photo */}
                <div
                  className="w-36 h-44 rounded-md overflow-hidden border border-gray-200 bg-gray-50 flex-shrink-0 mx-auto sm:mx-0 flex items-center justify-center shadow-xs"
                  style={{ width: "140px", height: "175px" }}
                >
                  {entry.photo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={entry.photo}
                      alt={entry.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-gray-400 p-2 text-center">
                      <User className="w-12 h-12 stroke-1 mb-1 text-gray-300" />
                      <span className="text-[11px]">No Photo</span>
                    </div>
                  )}
                </div>

                {/* Candidate Particulars (Dynamic from database) */}
                <div className="flex-1 w-full text-xs space-y-2">
                  <div className="grid grid-cols-12 gap-1 py-0.5">
                    <span className="col-span-5 sm:col-span-4 font-semibold text-gray-700">
                      Name
                    </span>
                    <span className="col-span-1 text-gray-400 text-center">:</span>
                    <span className="col-span-6 sm:col-span-7 font-bold text-gray-900">
                      {entry.name}
                    </span>
                  </div>

                  <div className="grid grid-cols-12 gap-1 py-0.5">
                    <span className="col-span-5 sm:col-span-4 font-semibold text-gray-700">
                      Father Name
                    </span>
                    <span className="col-span-1 text-gray-400 text-center">:</span>
                    <span className="col-span-6 sm:col-span-7 text-gray-800">
                      {entry.father_name || "-"}
                    </span>
                  </div>

                  <div className="grid grid-cols-12 gap-1 py-0.5">
                    <span className="col-span-5 sm:col-span-4 font-semibold text-gray-700">
                      Post Applied For
                    </span>
                    <span className="col-span-1 text-gray-400 text-center">:</span>
                    <span className="col-span-6 sm:col-span-7 font-semibold text-gray-900">
                      {entry.post_applied_for || "-"}
                    </span>
                  </div>

                  <div className="grid grid-cols-12 gap-1 py-0.5">
                    <span className="col-span-5 sm:col-span-4 font-semibold text-gray-700">
                      Department
                    </span>
                    <span className="col-span-1 text-gray-400 text-center">:</span>
                    <span className="col-span-6 sm:col-span-7 text-gray-800">
                      {entry.department || "Roads and Buildings Department, Andhra Pradesh"}
                    </span>
                  </div>

                  <div className="grid grid-cols-12 gap-1 py-0.5">
                    <span className="col-span-5 sm:col-span-4 font-semibold text-gray-700">
                      Application No.
                    </span>
                    <span className="col-span-1 text-gray-400 text-center">:</span>
                    <span className="col-span-6 sm:col-span-7 font-mono text-gray-800">
                      {entry.application_no || "-"}
                    </span>
                  </div>

                  <div className="grid grid-cols-12 gap-1 py-0.5">
                    <span className="col-span-5 sm:col-span-4 font-semibold text-gray-700">
                      Hall Ticket No.
                    </span>
                    <span className="col-span-1 text-gray-400 text-center">:</span>
                    <span className="col-span-6 sm:col-span-7 font-mono text-gray-800">
                      {entry.hall_ticket_no || "-"}
                    </span>
                  </div>

                  <div className="grid grid-cols-12 gap-1 py-0.5">
                    <span className="col-span-5 sm:col-span-4 font-semibold text-gray-700">
                      Date of Application
                    </span>
                    <span className="col-span-1 text-gray-400 text-center">:</span>
                    <span className="col-span-6 sm:col-span-7 text-gray-800">
                      {formatDate(entry.date_of_application)}
                    </span>
                  </div>

                  <div className="grid grid-cols-12 gap-1 py-0.5">
                    <span className="col-span-5 sm:col-span-4 font-semibold text-gray-700">
                      Examination
                    </span>
                    <span className="col-span-1 text-gray-400 text-center">:</span>
                    <span className="col-span-6 sm:col-span-7 text-gray-800">
                      {entry.examination || "-"}
                    </span>
                  </div>

                  <div className="grid grid-cols-12 gap-1 py-0.5">
                    <span className="col-span-5 sm:col-span-4 font-semibold text-gray-700">
                      Category
                    </span>
                    <span className="col-span-1 text-gray-400 text-center">:</span>
                    <span className="col-span-6 sm:col-span-7 text-gray-800">
                      {entry.category || "-"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Current Status Card (Editable on double-click) */}
            <EditableCurrentStatusCard entryId={entry.id} />
          </div>

          {/* Section 3 & 4: Editable Selection & Verification Details + Pending Certificates */}
          <EditableVerificationSections entryId={entry.id} />
        </main>
      </div>
    </div>
  );
}
