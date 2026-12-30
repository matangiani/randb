"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import DeleteConfirmModal from "./DeleteConfirmModal";

interface DeleteEntryButtonProps {
  id: string;
  name: string;
  candidateId?: string;
}

export default function DeleteEntryButton({ id, name, candidateId }: DeleteEntryButtonProps) {
  const router = useRouter();
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleConfirmDelete = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/entries/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        alert("Failed to delete record. Please try again.");
        return;
      }

      setModalOpen(false);
      router.push("/entries");
      router.refresh();
    } catch (err) {
      console.error(err);
      alert("Error deleting record.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setModalOpen(true)}
        className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-red-200 text-red-600 hover:bg-red-50 hover:border-red-400 text-xs sm:text-sm font-semibold rounded-lg shadow-xs transition"
      >
        <Trash2 className="w-4 h-4" />
        <span>Delete Record</span>
      </button>

      <DeleteConfirmModal
        isOpen={modalOpen}
        itemName={name}
        itemId={candidateId}
        loading={loading}
        onConfirm={handleConfirmDelete}
        onClose={() => setModalOpen(false)}
      />
    </>
  );
}
