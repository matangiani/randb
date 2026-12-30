"use client";

import React, { useState } from "react";

interface AdminToggleControlProps {
  initialEnabled: boolean;
}

export default function AdminToggleControl({ initialEnabled }: AdminToggleControlProps) {
  const [enabled, setEnabled] = useState(initialEnabled);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleToggle = async () => {
    try {
      setLoading(true);
      setMessage("");

      const nextState = !enabled;
      const res = await fetch("/api/admin/toggle-access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled: nextState }),
      });

      const data = await res.json();
      if (!res.ok) {
        setMessage(data.error || "Failed to update access state");
        return;
      }

      setEnabled(data.normalUserEnabled);
      setMessage(
        data.normalUserEnabled
          ? "Normal user access is now ENABLED. Regular staff can sign in."
          : "Normal user access is now DISABLED. Regular staff access is suspended."
      );
    } catch {
      setMessage("Network error. Could not update setting.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gray-50 border border-gray-200 rounded-xl p-6 sm:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="text-base font-bold text-gray-900">
          Normal User Portal Access
        </div>

        {/* Toggle Switch without checkmark or crossmark */}
        <button
          type="button"
          role="switch"
          aria-checked={enabled}
          disabled={loading}
          onClick={handleToggle}
          className={`relative inline-flex h-8 w-16 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:opacity-50 ${
            enabled ? "bg-primary" : "bg-gray-300"
          }`}
        >
          <span className="sr-only">Toggle Normal User Access</span>
          <span
            aria-hidden="true"
            className={`pointer-events-none inline-block h-7 w-7 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
              enabled ? "translate-x-8" : "translate-x-0"
            }`}
          />
        </button>
      </div>

      {/* Status indicator bar */}
      <div className="pt-4 border-t border-gray-200 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span
            className={`inline-block w-2.5 h-2.5 rounded-full ${
              enabled ? "bg-green-600 animate-pulse" : "bg-red-500"
            }`}
          />
          <span className="text-xs font-bold uppercase tracking-wider text-gray-700">
            Current Status:{" "}
            <span className={enabled ? "text-green-700 font-extrabold" : "text-red-600 font-extrabold"}>
              {enabled ? "ACTIVE (ENABLED)" : "SUSPENDED (DISABLED)"}
            </span>
          </span>
        </div>
      </div>

      {message && (
        <div
          className={`p-3 rounded-lg text-xs font-medium border ${
            enabled
              ? "bg-green-50 text-green-800 border-green-200"
              : "bg-red-50 text-red-800 border-red-200"
          }`}
        >
          {message}
        </div>
      )}
    </div>
  );
}
