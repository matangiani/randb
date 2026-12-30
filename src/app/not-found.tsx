import Link from "next/link";
import Header from "@/components/Header";
import { AlertCircle, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Header />
      <main className="flex-1 max-w-lg mx-auto w-full px-4 py-16 flex flex-col justify-center items-center text-center">
        <div className="w-16 h-16 rounded-full bg-red-100 text-red-600 flex items-center justify-center mb-4">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Record Not Found</h2>
        <p className="text-sm text-gray-600 mb-6">
          The requested personnel record or page does not exist in the Roads and Buildings Department database.
        </p>
        <Link
          href="/entries"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-white text-sm font-semibold rounded-lg hover:bg-primary-hover transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Saved Entries</span>
        </Link>
      </main>
    </div>
  );
}
