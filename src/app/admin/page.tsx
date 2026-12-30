import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import Header from "@/components/Header";
import Sidebar from "@/components/Sidebar";
import AdminToggleControl from "./AdminToggleControl";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getSession();

  // Strictly admin only
  if (!session) {
    redirect("/login");
  }

  if (session.role !== "admin") {
    redirect("/");
  }

  const normalUserEnabled = await db.isNormalUserEnabled();

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Header currentUser={session} />

      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 flex-1 flex flex-col md:flex-row gap-6">
        <Sidebar activeItem="Dashboard" />

        <main className="flex-1 min-w-0 max-w-2xl">
          {/* Navigation Breadcrumb */}
          <div className="mb-8">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600 hover:text-primary transition"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Dashboard</span>
            </Link>
          </div>

          {/* Admin Card */}
          <div className="bg-white border-2 border-gray-200 rounded-2xl shadow-sm p-6 sm:p-10">
            
            <div className="flex items-center gap-3 mb-6 pb-6 border-b border-gray-100">
              <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Administrator Console</h2>
              </div>
            </div>

            <div>
              {/* Single Control: Toggle Normal User Access */}
              <AdminToggleControl initialEnabled={normalUserEnabled} />
            </div>

          </div>
        </main>
      </div>

      {/* Footer */}
      <footer className="mt-auto py-6 border-t border-gray-100 text-center text-xs text-gray-400">
        System Security &amp; Access Administration &bull; AP R&amp;B Department
      </footer>
    </div>
  );
}
