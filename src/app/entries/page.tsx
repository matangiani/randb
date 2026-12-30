"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Header from "@/components/Header";
import Sidebar from "@/components/Sidebar";
import DeleteConfirmModal from "@/components/DeleteConfirmModal";
import { Search, ChevronLeft, ChevronRight, Edit3, Trash2, ArrowLeft, UserPlus, FileText } from "lucide-react";

interface EntryListItem {
  id: string;
  candidate_id?: string;
  name: string;
  post_applied_for?: string;
  application_no?: string;
}

export default function SavedEntriesPage() {
  const router = useRouter();
  const [entries, setEntries] = useState<EntryListItem[]>([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState<string | null>(null);

  // Delete state
  const [entryToDelete, setEntryToDelete] = useState<EntryListItem | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (data?.user) {
          setUserRole(data.user.role);
        }
      })
      .catch(() => {});
  }, []);

  const isAdmin = userRole === "admin";

  const fetchEntries = useCallback(async (targetPage = page, targetSearch = search) => {
    try {
      setLoading(true);
      const query = new URLSearchParams({
        page: targetPage.toString(),
        limit: "10",
        search: targetSearch.trim(),
      });
      const res = await fetch(`/api/entries?${query.toString()}`, { cache: "no-store" });
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      const data = await res.json();
      setEntries(data.entries || []);
      setTotal(data.total || 0);
      setTotalPages(data.totalPages || 1);
      setPage(data.currentPage || 1);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [page, search, router]);

  useEffect(() => {
    fetchEntries(1, search);
  }, [search]); // Trigger search immediately on input change

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setPage(newPage);
      fetchEntries(newPage, search);
    }
  };

  const handleConfirmDelete = async () => {
    if (!entryToDelete) return;
    try {
      setDeleteLoading(true);
      const res = await fetch(`/api/entries/${entryToDelete.id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        alert("Failed to delete entry. Please try again.");
        return;
      }

      // Remove from table and refresh
      setEntryToDelete(null);
      await fetchEntries(page, search);
    } catch (err) {
      console.error("Delete failed:", err);
      alert("Error deleting entry.");
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Header />

      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 flex-1 flex flex-col md:flex-row gap-6">
        <Sidebar activeItem="Dashboard" />

        <main className="flex-1 min-w-0">
        {/* Navigation & Header */}
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600 hover:text-primary transition mb-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Dashboard</span>
            </Link>
            <h2 className="text-2xl font-bold text-gray-900">Saved Application Entries</h2>
            <p className="text-xs sm:text-sm text-gray-500 mt-1">
              Showing official candidate records sorted newest first (10 entries per page).
            </p>
          </div>

          <Link
            href="/entries/new"
            className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-primary hover:bg-primary-hover text-white text-xs sm:text-sm font-semibold rounded-lg shadow hover:shadow-md transition self-start sm:self-auto"
          >
            <UserPlus className="w-4 h-4" />
            <span>Add New Entry</span>
          </Link>
        </div>

        {/* Search Bar */}
        <div className="mb-6">
          <div className="relative max-w-md w-full">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by Candidate ID, Name, Post, App No, or Hall Ticket..."
              className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-sm text-gray-900 focus:bg-white focus:border-primary focus:ring-1 focus:ring-primary outline-none transition"
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-xs text-gray-400 hover:text-gray-600"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Paginated Table */}
        <div className="border border-gray-200 rounded-xl overflow-hidden shadow-sm bg-white">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-[11px] font-bold uppercase tracking-wider text-gray-600">
                <th className="py-3 px-4 sm:px-6 w-36 sm:w-48">Candidate ID</th>
                <th className="py-3 px-4 sm:px-6">Full Name</th>
                {isAdmin && <th className="py-3 px-4 sm:px-6 text-right w-36 sm:w-48">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={isAdmin ? 3 : 2} className="py-12 text-center text-gray-500">
                    <div className="inline-block animate-spin w-6 h-6 border-2 border-primary border-t-transparent rounded-full mb-2"></div>
                    <div className="text-xs">Loading records...</div>
                  </td>
                </tr>
              ) : entries.length === 0 ? (
                <tr>
                  <td colSpan={isAdmin ? 3 : 2} className="py-12 text-center text-gray-500">
                    <FileText className="w-8 h-8 mx-auto text-gray-300 mb-2" />
                    <p className="font-semibold text-gray-700">No entries found</p>
                    <p className="text-xs text-gray-400 mt-1">
                      {search ? "No matching records found for your search query." : "No records registered yet."}
                    </p>
                  </td>
                </tr>
              ) : (
                entries.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-emerald-50/40 cursor-pointer transition group"
                    onClick={() => router.push(`/entries/${item.id}`)}
                  >
                    <td className="py-3.5 px-4 sm:px-6 whitespace-nowrap">
                      {item.candidate_id ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-mono font-bold tracking-wider bg-emerald-50 text-emerald-900 border border-emerald-200 shadow-xs group-hover:bg-primary group-hover:text-white group-hover:border-primary transition-all">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 group-hover:bg-white transition-colors"></span>
                          <span>{item.candidate_id}</span>
                        </span>
                      ) : (
                        <span className="text-gray-400 font-mono text-xs italic">-</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 sm:px-6 font-medium text-gray-900 group-hover:text-primary transition">
                      <div className="font-semibold">{item.name}</div>
                      {item.post_applied_for && (
                        <div className="text-xs text-gray-500 font-normal">{item.post_applied_for}</div>
                      )}
                    </td>
                    {isAdmin && (
                      <td className="py-3.5 px-4 sm:px-6 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="inline-flex items-center gap-2 justify-end">
                          <Link
                            href={`/entries/${item.id}/edit`}
                            className="inline-flex items-center gap-1 px-2.5 py-1 bg-white border border-gray-300 hover:border-primary hover:text-primary text-xs font-semibold rounded transition"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </Link>
                          <button
                            type="button"
                            onClick={() => setEntryToDelete(item)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 bg-white border border-red-200 text-red-600 hover:bg-red-50 hover:border-red-400 text-xs font-semibold rounded transition"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>

          {/* Pagination Controls */}
          <div className="px-4 sm:px-6 py-3.5 bg-gray-50 border-t border-gray-200 flex items-center justify-between">
            <div className="text-xs text-gray-600">
              Showing <span className="font-semibold">{entries.length ? (page - 1) * 10 + 1 : 0}</span> to{" "}
              <span className="font-semibold">{Math.min(page * 10, total)}</span> of{" "}
              <span className="font-semibold">{total}</span> entries
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1 || loading}
                onClick={() => handlePageChange(page - 1)}
                className="inline-flex items-center gap-1 px-3 py-1.5 bg-white border border-gray-300 rounded text-xs font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-40 disabled:hover:bg-white transition"
              >
                <ChevronLeft className="w-4 h-4" />
                <span className="hidden sm:inline">Previous</span>
              </button>

              <div className="text-xs font-medium text-gray-700 px-2">
                Page <span className="font-bold">{page}</span> of <span className="font-bold">{totalPages}</span>
              </div>

              <button
                type="button"
                disabled={page >= totalPages || loading}
                onClick={() => handlePageChange(page + 1)}
                className="inline-flex items-center gap-1 px-3 py-1.5 bg-white border border-gray-300 rounded text-xs font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-40 disabled:hover:bg-white transition"
              >
                <span className="hidden sm:inline">Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={Boolean(entryToDelete)}
        itemName={entryToDelete?.name}
        itemId={entryToDelete?.candidate_id}
        loading={deleteLoading}
        onConfirm={handleConfirmDelete}
        onClose={() => setEntryToDelete(null)}
      />
    </div>
  );
}
