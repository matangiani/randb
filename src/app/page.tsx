import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import Header from "@/components/Header";
import Sidebar from "@/components/Sidebar";
import { UserPlus, Users, Settings, AlertOctagon, ArrowUpRight } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  const normalUserEnabled = await db.isNormalUserEnabled();

  // If a normal user somehow enters while access is toggled off
  if (session.role === "normal" && !normalUserEnabled) {
    return (
      <div className="min-h-screen bg-white flex flex-col">
        <Header currentUser={session} />
        <main className="flex-1 max-w-lg mx-auto w-full px-4 py-16 flex flex-col justify-center items-center text-center">
          <div className="w-16 h-16 rounded-full bg-red-100 text-red-600 flex items-center justify-center mb-4">
            <AlertOctagon className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Portal Access Temporarily Disabled</h2>
          <p className="text-sm text-gray-600 mb-6">
            Normal user access has been disabled by the system administrator.
          </p>
          <form action="/api/auth/logout" method="POST">
            <button
              type="submit"
              className="px-5 py-2.5 bg-gray-800 text-white text-sm font-semibold rounded-lg hover:bg-gray-900 transition"
            >
              Sign Out
            </button>
          </form>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Header currentUser={session} />

      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 flex-1 flex flex-col md:flex-row gap-6">
        <Sidebar activeItem="Dashboard" />

        <main className="flex-1 min-w-0">
          {/* Action Buttons Grid */}
          {/* For normal user: 2 buttons. For admin user: 3 buttons */}
          <div
            className={`grid gap-6 ${
              session.role === "admin" ? "grid-cols-1 lg:grid-cols-3" : "grid-cols-1 sm:grid-cols-2"
            }`}
          >
            {/* Button 1: New Entry */}
            <Link
              href="/entries/new"
              className="group relative bg-white border-2 border-gray-200 hover:border-primary rounded-xl p-8 shadow-sm hover:shadow-md transition duration-200 flex flex-col justify-between"
            >
              <div>
                <div className="w-14 h-14 rounded-xl bg-emerald-50 text-primary flex items-center justify-center mb-6 group-hover:bg-primary group-hover:text-white transition">
                  <UserPlus className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 group-hover:text-primary transition flex items-center justify-between">
                  <span>New Entry</span>
                  <ArrowUpRight className="w-5 h-5 opacity-0 group-hover:opacity-100 transition transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </h3>
              </div>
              <div className="mt-8 pt-4 border-t border-gray-100 flex items-center text-xs font-semibold text-primary">
                <span>Create Record</span>
                <span className="ml-1">&rarr;</span>
              </div>
            </Link>

            {/* Button 2: Saved Entries */}
            <Link
              href="/entries"
              className="group relative bg-white border-2 border-gray-200 hover:border-primary rounded-xl p-8 shadow-sm hover:shadow-md transition duration-200 flex flex-col justify-between"
            >
              <div>
                <div className="w-14 h-14 rounded-xl bg-emerald-50 text-primary flex items-center justify-center mb-6 group-hover:bg-primary group-hover:text-white transition">
                  <Users className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 group-hover:text-primary transition flex items-center justify-between">
                  <span>Saved Entries</span>
                  <ArrowUpRight className="w-5 h-5 opacity-0 group-hover:opacity-100 transition transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </h3>
              </div>
              <div className="mt-8 pt-4 border-t border-gray-100 flex items-center text-xs font-semibold text-primary">
                <span>View Directory</span>
                <span className="ml-1">&rarr;</span>
              </div>
            </Link>

            {/* Button 3: Admin (Strictly for Admin user) */}
            {session.role === "admin" && (
              <Link
                href="/admin"
                className="group relative bg-white border-2 border-amber-200 hover:border-amber-500 rounded-xl p-8 shadow-sm hover:shadow-md transition duration-200 flex flex-col justify-between"
              >
                <div>
                  <div className="w-14 h-14 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center mb-6 group-hover:bg-amber-600 group-hover:text-white transition">
                    <Settings className="w-7 h-7" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 group-hover:text-amber-700 transition flex items-center justify-between">
                    <span>Admin</span>
                    <ArrowUpRight className="w-5 h-5 opacity-0 group-hover:opacity-100 transition transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </h3>
                </div>
                <div className="mt-8 pt-4 border-t border-amber-100 flex items-center text-xs font-semibold text-amber-700">
                  <span>Access Control</span>
                  <span className="ml-1">&rarr;</span>
                </div>
              </Link>
            )}
          </div>
        </main>
      </div>

      {/* Footer */}
      <footer className="mt-auto py-6 border-t border-gray-200 text-center text-xs text-gray-500 bg-white">
        Roads and Buildings Department, Government of Andhra Pradesh &bull; Vijayawada
      </footer>
    </div>
  );
}
