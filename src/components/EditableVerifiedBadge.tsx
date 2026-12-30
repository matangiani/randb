"use client";

import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  Clock,
  MinusCircle,
  XCircle,
  HelpCircle,
} from "lucide-react";

interface EditableVerifiedBadgeProps {
  entryId: string;
  defaultStatus?: string;
}

const BADGE_OPTIONS = [
  "Verified",
  "Pending",
  "Under Review",
  "In Progress",
  "Rejected",
  "Unverified",
];

export default function EditableVerifiedBadge({
  entryId,
  defaultStatus = "Verified",
}: EditableVerifiedBadgeProps) {
  const storageKey = `randb_verified_badge_${entryId}`;
  const [status, setStatus] = useState(defaultStatus);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        setStatus(saved);
      }
    } catch (e) {
      console.error("Failed to load badge status from localStorage:", e);
    }
  }, [storageKey]);

  const handleUpdate = (newStatus: string) => {
    setStatus(newStatus);
    setIsEditing(false);
    try {
      localStorage.setItem(storageKey, newStatus);
    } catch (e) {
      console.error("Failed to save badge status to localStorage:", e);
    }
  };

  const renderBadgeContent = (st: string) => {
    const s = st.toLowerCase();
    if (s === "verified") {
      return (
        <span className="inline-flex items-center gap-1 font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 select-none">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
          <span>{st}</span>
        </span>
      );
    }
    if (s === "pending") {
      return (
        <span className="inline-flex items-center gap-1 font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200 select-none">
          <Clock className="w-3.5 h-3.5 text-amber-600" />
          <span>{st}</span>
        </span>
      );
    }
    if (s === "under review" || s === "in progress") {
      return (
        <span className="inline-flex items-center gap-1 font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200 select-none">
          <Clock className="w-3.5 h-3.5 text-blue-600" />
          <span>{st}</span>
        </span>
      );
    }
    if (s === "rejected") {
      return (
        <span className="inline-flex items-center gap-1 font-bold text-red-700 bg-red-50 px-2 py-0.5 rounded-full border border-red-200 select-none">
          <XCircle className="w-3.5 h-3.5 text-red-600" />
          <span>{st}</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 font-bold text-gray-700 bg-gray-50 px-2 py-0.5 rounded-full border border-gray-200 select-none">
        <MinusCircle className="w-3.5 h-3.5 text-gray-500" />
        <span>{st}</span>
      </span>
    );
  };

  if (isEditing) {
    return (
      <select
        autoFocus
        value={status}
        onChange={(e) => handleUpdate(e.target.value)}
        onBlur={() => setIsEditing(false)}
        className="px-2 py-0.5 text-xs font-semibold rounded-full border border-primary bg-white text-gray-900 outline-none focus:ring-1 focus:ring-primary shadow-xs"
      >
        {BADGE_OPTIONS.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    );
  }

  return (
    <div
      onDoubleClick={() => setIsEditing(true)}
      title="Double click to edit badge status"
      className="cursor-pointer inline-block"
    >
      {renderBadgeContent(status)}
    </div>
  );
}
