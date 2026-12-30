"use client";

import React, { useEffect, useState } from "react";
import { Clock, FileText, CheckCircle2, XCircle, Search, MinusCircle } from "lucide-react";

interface EditableCurrentStatusCardProps {
  entryId: string;
}

export interface CurrentStatusData {
  headlineStatus: string;
  stage: string;
  status: string;
  nextAction: string;
  expectedUpdate: string;
}

const DEFAULT_CURRENT_STATUS: CurrentStatusData = {
  headlineStatus: "Posting Verification Pending",
  stage: "Vijayawada (R&B) Division",
  status: "Under Training",
  nextAction: "Verification by Roads and Buildings Department",
  expectedUpdate: "Within 15 Working Days",
};

const HEADLINE_STATUS_OPTIONS = [
  "Posting Verification Pending",
  "Verification Completed",
  "Under Training",
  "Document Verification In Progress",
  "Certificate Verification Pending",
  "Posting Order Issued",
  "Application Under Review",
  "On Hold",
  "Rejected",
];

const STATUS_FIELD_OPTIONS = [
  "Under Training",
  "Qualified",
  "In Progress",
  "Completed",
  "Pending",
  "Under Review",
  "On Hold",
  "Confirmed",
  "Rejected",
];

export default function EditableCurrentStatusCard({
  entryId,
}: EditableCurrentStatusCardProps) {
  const storageKey = `randb_current_status_${entryId}`;
  const [data, setData] = useState<CurrentStatusData>(DEFAULT_CURRENT_STATUS);
  const [editingField, setEditingField] = useState<keyof CurrentStatusData | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        setData(JSON.parse(saved));
      }
    } catch (e) {
      console.error("Failed to load current status from localStorage:", e);
    }
  }, [storageKey]);

  const updateField = (field: keyof CurrentStatusData, value: string) => {
    const updated = {
      ...data,
      [field]: value,
    };
    setData(updated);
    try {
      localStorage.setItem(storageKey, JSON.stringify(updated));
    } catch (e) {
      console.error("Failed to save current status to localStorage:", e);
    }
  };

  const getHeadlineBoxStyle = (status: string) => {
    const s = status.toLowerCase();
    if (s.includes("completed") || s.includes("issued") || s.includes("qualified") || s.includes("confirmed")) {
      return {
        box: "bg-emerald-50/70 border-emerald-200",
        text: "text-emerald-800",
        icon: <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />,
      };
    }
    if (s.includes("rejected")) {
      return {
        box: "bg-red-50/70 border-red-200",
        text: "text-red-800",
        icon: <XCircle className="w-4 h-4 text-red-600 flex-shrink-0" />,
      };
    }
    if (s.includes("review") || s.includes("progress")) {
      return {
        box: "bg-blue-50/70 border-blue-200",
        text: "text-blue-800",
        icon: <Clock className="w-4 h-4 text-blue-600 flex-shrink-0" />,
      };
    }
    // Default amber pending
    return {
      box: "bg-amber-50/70 border-amber-200",
      text: "text-[#9a6b1f]",
      icon: <Clock className="w-4 h-4 text-[#b8860b] flex-shrink-0" />,
    };
  };

  const headlineStyle = getHeadlineBoxStyle(data.headlineStatus);

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-5 shadow-xs flex flex-col justify-between">
      <div>
        <div className="flex items-center gap-1.5 font-bold text-xs text-primary border-b border-gray-100 pb-2 mb-3">
          <FileText className="w-3.5 h-3.5 text-primary" />
          <span>Current Status</span>
        </div>

        {/* Status highlighted box (Editable on double-click) */}
        <div
          onDoubleClick={() => setEditingField("headlineStatus")}
          className={`${headlineStyle.box} border rounded-lg p-3 text-center mb-4 cursor-pointer select-none`}
          title="Double click to edit status"
        >
          {editingField === "headlineStatus" ? (
            <select
              autoFocus
              value={data.headlineStatus}
              onChange={(e) => {
                updateField("headlineStatus", e.target.value);
                setEditingField(null);
              }}
              onBlur={() => setEditingField(null)}
              className="w-full px-2 py-1 border border-primary rounded bg-white text-xs font-bold text-gray-900 outline-none focus:ring-1 focus:ring-primary"
            >
              {HEADLINE_STATUS_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          ) : (
            <div className={`flex items-center justify-center gap-2 ${headlineStyle.text} font-bold text-xs sm:text-sm`}>
              {headlineStyle.icon}
              <span>{data.headlineStatus}</span>
            </div>
          )}
        </div>

        {/* Details List (All editable on double-click) */}
        <div className="space-y-2 text-xs">
          {/* Stage */}
          <div
            className="grid grid-cols-12 gap-1 py-0.5"
            onDoubleClick={() => setEditingField("stage")}
          >
            <span className="col-span-5 font-semibold text-gray-600">Stage</span>
            <span className="col-span-1 text-gray-400 text-center">:</span>
            <div className="col-span-6 font-medium text-gray-800">
              {editingField === "stage" ? (
                <input
                  type="text"
                  autoFocus
                  value={data.stage}
                  onChange={(e) => updateField("stage", e.target.value)}
                  onBlur={() => setEditingField(null)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === "Escape") setEditingField(null);
                  }}
                  className="w-full px-1.5 py-0.5 border border-primary rounded bg-white text-xs outline-none focus:ring-1 focus:ring-primary"
                />
              ) : (
                <span>{data.stage}</span>
              )}
            </div>
          </div>

          {/* Status */}
          <div
            className="grid grid-cols-12 gap-1 py-0.5"
            onDoubleClick={() => setEditingField("status")}
          >
            <span className="col-span-5 font-semibold text-gray-600">Status</span>
            <span className="col-span-1 text-gray-400 text-center">:</span>
            <div className="col-span-6 font-medium text-gray-800">
              {editingField === "status" ? (
                <select
                  autoFocus
                  value={data.status}
                  onChange={(e) => {
                    updateField("status", e.target.value);
                    setEditingField(null);
                  }}
                  onBlur={() => setEditingField(null)}
                  className="w-full px-1.5 py-0.5 border border-primary rounded bg-white text-xs outline-none focus:ring-1 focus:ring-primary font-medium text-gray-900"
                >
                  {STATUS_FIELD_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              ) : (
                <span>{data.status}</span>
              )}
            </div>
          </div>

          {/* Next Action */}
          <div
            className="grid grid-cols-12 gap-1 py-0.5"
            onDoubleClick={() => setEditingField("nextAction")}
          >
            <span className="col-span-5 font-semibold text-gray-600">Next Action</span>
            <span className="col-span-1 text-gray-400 text-center">:</span>
            <div className="col-span-6 font-medium text-gray-800">
              {editingField === "nextAction" ? (
                <input
                  type="text"
                  autoFocus
                  value={data.nextAction}
                  onChange={(e) => updateField("nextAction", e.target.value)}
                  onBlur={() => setEditingField(null)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === "Escape") setEditingField(null);
                  }}
                  className="w-full px-1.5 py-0.5 border border-primary rounded bg-white text-xs outline-none focus:ring-1 focus:ring-primary"
                />
              ) : (
                <span>{data.nextAction}</span>
              )}
            </div>
          </div>

          {/* Expected Update */}
          <div
            className="grid grid-cols-12 gap-1 pt-1 border-t border-gray-100"
            onDoubleClick={() => setEditingField("expectedUpdate")}
          >
            <span className="col-span-5 font-semibold text-gray-600">Expected Update</span>
            <span className="col-span-1 text-gray-400 text-center">:</span>
            <div className="col-span-6 font-medium text-gray-800">
              {editingField === "expectedUpdate" ? (
                <input
                  type="text"
                  autoFocus
                  value={data.expectedUpdate}
                  onChange={(e) => updateField("expectedUpdate", e.target.value)}
                  onBlur={() => setEditingField(null)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === "Escape") setEditingField(null);
                  }}
                  className="w-full px-1.5 py-0.5 border border-primary rounded bg-white text-xs outline-none focus:ring-1 focus:ring-primary"
                />
              ) : (
                <span>{data.expectedUpdate}</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Action Button */}
      <button
        type="button"
        className="w-full mt-4 py-2 px-3 bg-primary hover:bg-primary-hover text-white text-xs font-semibold rounded-md flex items-center justify-center gap-1.5 shadow-xs transition"
      >
        <Search className="w-3.5 h-3.5" />
        <span>Track Application</span>
      </button>
    </div>
  );
}
