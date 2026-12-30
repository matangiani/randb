"use client";

import React, { useEffect, useState, useRef } from "react";
import {
  CheckCircle2,
  MinusCircle,
  Clock,
  XCircle,
  FileSpreadsheet,
  FileCheck2,
} from "lucide-react";

export interface SelectionRow {
  sno: string;
  process: string;
  status: string;
  remarks: string;
  date: string;
}

export interface CertificateItem {
  id: string;
  name: string;
  status: string;
}

export interface PostingVerificationData {
  officeDivision: string;
  proposedPosting: string;
  verificationStatus: string;
  post: string;
  reportingDate: string;
  remarks: string;
}

const DEFAULT_POSTING_DATA: PostingVerificationData = {
  officeDivision: "Vijayawada (R&B) Division",
  proposedPosting: "Not Yet Confirmed",
  verificationStatus: "Confirmed",
  post: "Assistant Executive Engineer",
  reportingDate: "Not Issued",
  remarks: "Subject to certificate verification and departmental orders.",
};

const POSTING_STATUS_OPTIONS = [
  "Confirmed",
  "Qualified",
  "In Progress",
  "Under Review",
  "Pending",
  "Not Issued",
  "Rejected",
];

const DEFAULT_SELECTION_ROWS: SelectionRow[] = [
  {
    sno: "1",
    process: "Application Submission",
    status: "Completed",
    remarks: "Application received",
    date: "2027-01-15",
  },
  {
    sno: "2",
    process: "Written Examination",
    status: "Qualified",
    remarks: "Eligible for next stage On G.O.M.S.No.98 (without Exam)",
    date: "2027-02-20",
  },
  {
    sno: "3",
    process: "Document Verification",
    status: "Qualified",
    remarks: "At Vijayawada (R&B) Division",
    date: "2027-03-18",
  },
  {
    sno: "4",
    process: "Certificate Verification",
    status: "Qualified",
    remarks: "Under verification by authorities",
    date: "2027-04-22",
  },
  {
    sno: "5",
    process: "Selection List",
    status: "Qualified",
    remarks: "Awaiting official confirmation",
    date: "2027-05-30",
  },
  {
    sno: "6",
    process: "Posting Order",
    status: "Not Issued",
    remarks: "Will be issued after final verification",
    date: "2027-06-25",
  },
  {
    sno: "7",
    process: "Reporting Date",
    status: "Not Scheduled",
    remarks: "Will be notified soon",
    date: "2027-07-30",
  },
];

const DEFAULT_CERTIFICATES: CertificateItem[] = [
  { id: "1", name: "1. Educational Certificates", status: "Submitted" },
  { id: "2", name: "2. Caste / Community Certificate (if applicable)", status: "Submitted" },
  { id: "3", name: "3. R&B Department Certificate", status: "Submitted" },
  { id: "4", name: "4. Local / Residence Certificate", status: "Submitted" },
  { id: "5", name: "5. Identity Proof (Aadhaar / Other)", status: "Submitted" },
  { id: "6", name: "6. Experience Certificate (if applicable)", status: "Submitted" },
];

const STATUS_OPTIONS_TABLE = [
  "Completed",
  "Qualified",
  "In Progress",
  "Under Review",
  "Pending",
  "Not Issued",
  "Not Scheduled",
  "Rejected",
  "Disqualified",
];

const STATUS_OPTIONS_CERT = [
  "Submitted",
  "Verified",
  "Under Review",
  "Pending",
  "Not Submitted",
  "Rejected",
];

function formatDisplayDate(val: string): string {
  if (!val || val === "--") return "--";
  if (/^\d{4}-\d{2}-\d{2}$/.test(val)) {
    const [y, m, d] = val.split("-");
    return `${d}-${m}-${y}`;
  }
  return val;
}

function renderTableStatusBadge(status: string) {
  const s = status.toLowerCase();
  if (s.includes("completed") || s.includes("qualified")) {
    return (
      <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold select-none">
        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
        <span>{status}</span>
      </span>
    );
  }
  if (s.includes("not issued") || s.includes("not scheduled") || s.includes("not")) {
    return (
      <span className="inline-flex items-center gap-1 text-gray-500 font-semibold select-none">
        <MinusCircle className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
        <span>{status}</span>
      </span>
    );
  }
  if (s.includes("rejected") || s.includes("disqualified")) {
    return (
      <span className="inline-flex items-center gap-1 text-red-600 font-semibold select-none">
        <XCircle className="w-3.5 h-3.5 text-red-500 flex-shrink-0" />
        <span>{status}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-blue-700 font-semibold select-none">
      <Clock className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />
      <span>{status}</span>
    </span>
  );
}

function renderCertStatusBadge(status: string) {
  const s = status.toLowerCase();
  if (s === "verified") {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800 border border-emerald-300 select-none">
        <CheckCircle2 className="w-3 h-3 text-emerald-700" />
        <span>{status}</span>
      </span>
    );
  }
  if (s === "rejected") {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-red-50 text-red-700 border border-red-200 select-none">
        <XCircle className="w-3 h-3 text-red-600" />
        <span>{status}</span>
      </span>
    );
  }
  if (s === "not submitted") {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-gray-100 text-gray-600 border border-gray-300 select-none">
        <MinusCircle className="w-3 h-3 text-gray-500" />
        <span>{status}</span>
      </span>
    );
  }
  if (s === "pending") {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200 select-none">
        <Clock className="w-3 h-3 text-amber-600" />
        <span>{status}</span>
      </span>
    );
  }
  if (s === "under review") {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200 select-none">
        <Clock className="w-3 h-3 text-blue-600" />
        <span>{status}</span>
      </span>
    );
  }
  // Default "Submitted"
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 select-none">
      <Clock className="w-3 h-3 text-emerald-600" />
      <span>{status}</span>
    </span>
  );
}

interface EditableVerificationSectionsProps {
  entryId: string;
}

export default function EditableVerificationSections({
  entryId,
}: EditableVerificationSectionsProps) {
  const tableStorageKey = `randb_selection_details_${entryId}`;
  const certStorageKey = `randb_pending_certs_${entryId}`;
  const postingStorageKey = `randb_posting_verification_${entryId}`;

  const [rows, setRows] = useState<SelectionRow[]>(DEFAULT_SELECTION_ROWS);
  const [certs, setCerts] = useState<CertificateItem[]>(DEFAULT_CERTIFICATES);
  const [postingData, setPostingData] = useState<PostingVerificationData>(DEFAULT_POSTING_DATA);
  const [mounted, setMounted] = useState(false);

  // Table inline editing state
  const [editingCell, setEditingCell] = useState<{
    rowIndex: number;
    col: keyof SelectionRow;
  } | null>(null);

  // Cert status inline editing state
  const [editingCertIndex, setEditingCertIndex] = useState<number | null>(null);

  // Posting verification inline editing state
  const [editingPostingField, setEditingPostingField] = useState<keyof PostingVerificationData | null>(null);

  // Load from localStorage on client mount
  useEffect(() => {
    setMounted(true);
    try {
      const savedRows = localStorage.getItem(tableStorageKey);
      if (savedRows) {
        setRows(JSON.parse(savedRows));
      }
      const savedCerts = localStorage.getItem(certStorageKey);
      if (savedCerts) {
        setCerts(JSON.parse(savedCerts));
      }
      const savedPosting = localStorage.getItem(postingStorageKey);
      if (savedPosting) {
        setPostingData(JSON.parse(savedPosting));
      }
    } catch (e) {
      console.error("Failed to load from localStorage:", e);
    }
  }, [tableStorageKey, certStorageKey, postingStorageKey]);

  // Save rows update
  const handleUpdateRow = (
    rowIndex: number,
    col: keyof SelectionRow,
    value: string
  ) => {
    const updated = [...rows];
    updated[rowIndex] = {
      ...updated[rowIndex],
      [col]: value,
    };
    setRows(updated);
    try {
      localStorage.setItem(tableStorageKey, JSON.stringify(updated));
    } catch (e) {
      console.error("Failed to save to localStorage:", e);
    }
  };

  // Save cert status update
  const handleUpdateCertStatus = (certIndex: number, newStatus: string) => {
    const updated = [...certs];
    updated[certIndex] = {
      ...updated[certIndex],
      status: newStatus,
    };
    setCerts(updated);
    try {
      localStorage.setItem(certStorageKey, JSON.stringify(updated));
    } catch (e) {
      console.error("Failed to save certs to localStorage:", e);
    }
  };

  // Save posting verification update
  const handleUpdatePosting = (field: keyof PostingVerificationData, value: string) => {
    const updated = {
      ...postingData,
      [field]: value,
    };
    setPostingData(updated);
    try {
      localStorage.setItem(postingStorageKey, JSON.stringify(updated));
    } catch (e) {
      console.error("Failed to save posting data to localStorage:", e);
    }
  };

  return (
    <div className="space-y-5">
      {/* Section 3: Selection & Verification Details Table */}
      <div className="bg-white border border-gray-200 rounded-lg p-5 shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-1.5 font-bold text-xs sm:text-sm text-primary">
            <FileSpreadsheet className="w-4 h-4 text-primary" />
            <span>Selection &amp; Verification Details</span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border border-gray-200 border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-gray-700 font-bold">
                <th className="py-2.5 px-3 w-12 text-center border-r border-gray-200">
                  S.No
                </th>
                <th className="py-2.5 px-3 w-52 border-r border-gray-200">
                  Process
                </th>
                <th className="py-2.5 px-3 w-40 border-r border-gray-200">
                  Status
                </th>
                <th className="py-2.5 px-3 border-r border-gray-200">
                  Remarks
                </th>
                <th className="py-2.5 px-3 w-32 text-center">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-gray-800">
              {rows.map((row, rIdx) => (
                <tr key={rIdx} className="hover:bg-gray-50/60 transition">
                  {/* Column 1: S.No (Text type - Editable on double-click) */}
                  <td
                    className="py-2 px-3 text-center border-r border-gray-100 font-medium"
                    onDoubleClick={() => setEditingCell({ rowIndex: rIdx, col: "sno" })}
                  >
                    {editingCell?.rowIndex === rIdx && editingCell?.col === "sno" ? (
                      <input
                        type="text"
                        autoFocus
                        value={row.sno}
                        onChange={(e) => handleUpdateRow(rIdx, "sno", e.target.value)}
                        onBlur={() => setEditingCell(null)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === "Escape") {
                            setEditingCell(null);
                          }
                        }}
                        className="w-10 text-center px-1 py-0.5 border border-primary rounded bg-white text-xs outline-none focus:ring-1 focus:ring-primary"
                      />
                    ) : (
                      <span>{row.sno}</span>
                    )}
                  </td>

                  {/* Column 2: Process (Text type - Editable on double-click) */}
                  <td
                    className="py-2 px-3 border-r border-gray-100 font-medium"
                    onDoubleClick={() =>
                      setEditingCell({ rowIndex: rIdx, col: "process" })
                    }
                  >
                    {editingCell?.rowIndex === rIdx &&
                    editingCell?.col === "process" ? (
                      <input
                        type="text"
                        autoFocus
                        value={row.process}
                        onChange={(e) =>
                          handleUpdateRow(rIdx, "process", e.target.value)
                        }
                        onBlur={() => setEditingCell(null)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === "Escape") {
                            setEditingCell(null);
                          }
                        }}
                        className="w-full px-2 py-0.5 border border-primary rounded bg-white text-xs outline-none focus:ring-1 focus:ring-primary font-medium"
                      />
                    ) : (
                      <span>{row.process}</span>
                    )}
                  </td>

                  {/* Column 3: Status (Dropdown type - Editable on double-click) */}
                  <td
                    className="py-2 px-3 border-r border-gray-100"
                    onDoubleClick={() =>
                      setEditingCell({ rowIndex: rIdx, col: "status" })
                    }
                  >
                    {editingCell?.rowIndex === rIdx &&
                    editingCell?.col === "status" ? (
                      <select
                        autoFocus
                        value={row.status}
                        onChange={(e) => {
                          handleUpdateRow(rIdx, "status", e.target.value);
                          setEditingCell(null);
                        }}
                        onBlur={() => setEditingCell(null)}
                        className="px-2 py-0.5 border border-primary rounded bg-white text-xs outline-none focus:ring-1 focus:ring-primary font-medium text-gray-900"
                      >
                        {STATUS_OPTIONS_TABLE.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    ) : (
                      renderTableStatusBadge(row.status)
                    )}
                  </td>

                  {/* Column 4: Remarks (Text type - Editable on double-click) */}
                  <td
                    className="py-2 px-3 border-r border-gray-100 text-gray-600"
                    onDoubleClick={() =>
                      setEditingCell({ rowIndex: rIdx, col: "remarks" })
                    }
                  >
                    {editingCell?.rowIndex === rIdx &&
                    editingCell?.col === "remarks" ? (
                      <input
                        type="text"
                        autoFocus
                        value={row.remarks}
                        onChange={(e) =>
                          handleUpdateRow(rIdx, "remarks", e.target.value)
                        }
                        onBlur={() => setEditingCell(null)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === "Escape") {
                            setEditingCell(null);
                          }
                        }}
                        className="w-full px-2 py-0.5 border border-primary rounded bg-white text-xs outline-none focus:ring-1 focus:ring-primary text-gray-800"
                      />
                    ) : (
                      <span>{row.remarks || "--"}</span>
                    )}
                  </td>

                  {/* Column 5: Date (Date input type - Editable on double-click) */}
                  <td
                    className="py-2 px-3 text-center font-mono"
                    onDoubleClick={() =>
                      setEditingCell({ rowIndex: rIdx, col: "date" })
                    }
                  >
                    {editingCell?.rowIndex === rIdx &&
                    editingCell?.col === "date" ? (
                      <input
                        type="date"
                        autoFocus
                        value={/^\d{4}-\d{2}-\d{2}$/.test(row.date) ? row.date : "2027-01-15"}
                        onChange={(e) =>
                          handleUpdateRow(rIdx, "date", e.target.value)
                        }
                        onBlur={() => setEditingCell(null)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === "Escape") {
                            setEditingCell(null);
                          }
                        }}
                        className="px-1 py-0.5 border border-primary rounded bg-white text-xs outline-none focus:ring-1 focus:ring-primary font-mono text-gray-900"
                      />
                    ) : (
                      <span className={row.date && row.date !== "--" ? "text-gray-700" : "text-gray-400"}>
                        {formatDisplayDate(row.date)}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Section 4: Bottom Grid (Pending Certificates + Posting Verification) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Card A: Pending Certificates for Verification */}
        <div className="bg-white border border-gray-200 rounded-lg p-5 shadow-xs">
          <div className="flex items-center justify-between border-b border-gray-100 pb-2.5 mb-3">
            <div className="flex items-center gap-1.5 font-bold text-xs sm:text-sm text-primary">
              <FileCheck2 className="w-4 h-4 text-primary" />
              <span>Pending Certificates for Verification</span>
            </div>
          </div>

          <div className="space-y-2.5 text-xs">
            {certs.map((cert, cIdx) => (
              <div
                key={cert.id}
                className="flex items-center justify-between gap-2 py-1 border-b border-gray-50 last:border-0"
              >
                <span className="font-medium text-gray-800">{cert.name}</span>

                {/* Status Badge: Editable on Double-Click with Dropdown */}
                <div
                  onDoubleClick={() => setEditingCertIndex(cIdx)}
                  className="cursor-pointer"
                >
                  {editingCertIndex === cIdx ? (
                    <select
                      autoFocus
                      value={cert.status}
                      onChange={(e) => {
                        handleUpdateCertStatus(cIdx, e.target.value);
                        setEditingCertIndex(null);
                      }}
                      onBlur={() => setEditingCertIndex(null)}
                      className="px-2 py-0.5 border border-primary rounded bg-white text-[11px] font-semibold text-gray-900 outline-none focus:ring-1 focus:ring-primary shadow-xs"
                    >
                      {STATUS_OPTIONS_CERT.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  ) : (
                    renderCertStatusBadge(cert.status)
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Card B: Posting Verification (All editable on double-click) */}
        <div className="bg-white border border-gray-200 rounded-lg p-5 shadow-xs">
          <div className="flex items-center gap-1.5 font-bold text-xs sm:text-sm text-primary border-b border-gray-100 pb-2.5 mb-3">
            <div className="w-4 h-4 rounded-full bg-emerald-50 text-primary flex items-center justify-center font-bold text-[10px]">
              📍
            </div>
            <span>Posting Verification</span>
          </div>

          <div className="space-y-2.5 text-xs">
            {/* Office / Division */}
            <div
              className="grid grid-cols-12 gap-1 py-0.5 cursor-pointer"
              onDoubleClick={() => setEditingPostingField("officeDivision")}
              title="Double click to edit"
            >
              <span className="col-span-5 font-semibold text-gray-600">
                Office / Division
              </span>
              <span className="col-span-1 text-gray-400 text-center">:</span>
              <div className="col-span-6 font-medium text-gray-800">
                {editingPostingField === "officeDivision" ? (
                  <input
                    type="text"
                    autoFocus
                    value={postingData.officeDivision}
                    onChange={(e) =>
                      handleUpdatePosting("officeDivision", e.target.value)
                    }
                    onBlur={() => setEditingPostingField(null)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === "Escape")
                        setEditingPostingField(null);
                    }}
                    className="w-full px-1.5 py-0.5 border border-primary rounded bg-white text-xs outline-none focus:ring-1 focus:ring-primary font-medium"
                  />
                ) : (
                  <span>{postingData.officeDivision}</span>
                )}
              </div>
            </div>

            {/* Proposed Posting */}
            <div
              className="grid grid-cols-12 gap-1 py-0.5 cursor-pointer"
              onDoubleClick={() => setEditingPostingField("proposedPosting")}
              title="Double click to edit"
            >
              <span className="col-span-5 font-semibold text-gray-600">
                Proposed Posting
              </span>
              <span className="col-span-1 text-gray-400 text-center">:</span>
              <div className="col-span-6 font-medium text-gray-800">
                {editingPostingField === "proposedPosting" ? (
                  <input
                    type="text"
                    autoFocus
                    value={postingData.proposedPosting}
                    onChange={(e) =>
                      handleUpdatePosting("proposedPosting", e.target.value)
                    }
                    onBlur={() => setEditingPostingField(null)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === "Escape")
                        setEditingPostingField(null);
                    }}
                    className="w-full px-1.5 py-0.5 border border-primary rounded bg-white text-xs outline-none focus:ring-1 focus:ring-primary font-medium"
                  />
                ) : (
                  <span>{postingData.proposedPosting}</span>
                )}
              </div>
            </div>

            {/* Verification Status */}
            <div
              className="grid grid-cols-12 gap-1 py-0.5 cursor-pointer"
              onDoubleClick={() => setEditingPostingField("verificationStatus")}
              title="Double click to edit status"
            >
              <span className="col-span-5 font-semibold text-gray-600">
                Verification Status
              </span>
              <span className="col-span-1 text-gray-400 text-center">:</span>
              <div className="col-span-6 font-bold">
                {editingPostingField === "verificationStatus" ? (
                  <select
                    autoFocus
                    value={postingData.verificationStatus}
                    onChange={(e) => {
                      handleUpdatePosting("verificationStatus", e.target.value);
                      setEditingPostingField(null);
                    }}
                    onBlur={() => setEditingPostingField(null)}
                    className="w-full px-1.5 py-0.5 border border-primary rounded bg-white text-xs outline-none focus:ring-1 focus:ring-primary font-semibold text-gray-900"
                  >
                    {POSTING_STATUS_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                ) : (
                  <span
                    className={
                      postingData.verificationStatus.toLowerCase().includes("confirmed") ||
                      postingData.verificationStatus.toLowerCase().includes("qualified")
                        ? "text-emerald-700"
                        : postingData.verificationStatus.toLowerCase().includes("rejected")
                        ? "text-red-600"
                        : postingData.verificationStatus.toLowerCase().includes("pending")
                        ? "text-amber-700"
                        : "text-gray-800"
                    }
                  >
                    {postingData.verificationStatus}
                  </span>
                )}
              </div>
            </div>

            {/* Post */}
            <div
              className="grid grid-cols-12 gap-1 py-0.5 cursor-pointer"
              onDoubleClick={() => setEditingPostingField("post")}
              title="Double click to edit"
            >
              <span className="col-span-5 font-semibold text-gray-600">Post</span>
              <span className="col-span-1 text-gray-400 text-center">:</span>
              <div className="col-span-6 font-medium text-gray-800">
                {editingPostingField === "post" ? (
                  <input
                    type="text"
                    autoFocus
                    value={postingData.post}
                    onChange={(e) => handleUpdatePosting("post", e.target.value)}
                    onBlur={() => setEditingPostingField(null)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === "Escape")
                        setEditingPostingField(null);
                    }}
                    className="w-full px-1.5 py-0.5 border border-primary rounded bg-white text-xs outline-none focus:ring-1 focus:ring-primary font-medium"
                  />
                ) : (
                  <span>{postingData.post}</span>
                )}
              </div>
            </div>

            {/* Reporting Date */}
            <div
              className="grid grid-cols-12 gap-1 py-0.5 cursor-pointer"
              onDoubleClick={() => setEditingPostingField("reportingDate")}
              title="Double click to edit date"
            >
              <span className="col-span-5 font-semibold text-gray-600">
                Reporting Date
              </span>
              <span className="col-span-1 text-gray-400 text-center">:</span>
              <div className="col-span-6 font-medium text-gray-800">
                {editingPostingField === "reportingDate" ? (
                  <input
                    type="text"
                    autoFocus
                    value={postingData.reportingDate}
                    onChange={(e) =>
                      handleUpdatePosting("reportingDate", e.target.value)
                    }
                    onBlur={() => setEditingPostingField(null)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === "Escape")
                        setEditingPostingField(null);
                    }}
                    placeholder="e.g. 2027-07-30 or Not Issued"
                    className="w-full px-1.5 py-0.5 border border-primary rounded bg-white text-xs outline-none focus:ring-1 focus:ring-primary font-medium"
                  />
                ) : (
                  <span>
                    {/^\d{4}-\d{2}-\d{2}$/.test(postingData.reportingDate)
                      ? formatDisplayDate(postingData.reportingDate)
                      : postingData.reportingDate}
                  </span>
                )}
              </div>
            </div>

            {/* Remarks */}
            <div
              className="grid grid-cols-12 gap-1 pt-1.5 border-t border-gray-100 cursor-pointer"
              onDoubleClick={() => setEditingPostingField("remarks")}
              title="Double click to edit remarks"
            >
              <span className="col-span-5 font-semibold text-gray-600">
                Remarks
              </span>
              <span className="col-span-1 text-gray-400 text-center">:</span>
              <div className="col-span-6 text-gray-600 leading-relaxed">
                {editingPostingField === "remarks" ? (
                  <input
                    type="text"
                    autoFocus
                    value={postingData.remarks}
                    onChange={(e) =>
                      handleUpdatePosting("remarks", e.target.value)
                    }
                    onBlur={() => setEditingPostingField(null)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === "Escape")
                        setEditingPostingField(null);
                    }}
                    className="w-full px-1.5 py-0.5 border border-primary rounded bg-white text-xs outline-none focus:ring-1 focus:ring-primary"
                  />
                ) : (
                  <span>{postingData.remarks}</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
