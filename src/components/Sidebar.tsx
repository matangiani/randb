"use client";

import React from "react";
import {
  LayoutDashboard,
  User,
  FileText,
  CheckCircle2,
  Award,
  Briefcase,
  FileCheck,
  MessageSquare,
  Printer,
  HelpCircle,
} from "lucide-react";

interface SidebarProps {
  activeItem?: string;
}

export default function Sidebar({ activeItem = "Dashboard" }: SidebarProps) {
  const navLinks = [
    { label: "Dashboard", href: "#", icon: LayoutDashboard },
    { label: "Personal Details", href: "#", icon: User },
    { label: "Application Details", href: "#", icon: FileText },
    { label: "Selection Status", href: "#", icon: CheckCircle2 },
    { label: "Certificate Verification", href: "#", icon: Award },
    { label: "Posting Verification", href: "#", icon: Briefcase },
    { label: "Document Status", href: "#", icon: FileCheck },
    { label: "Communication", href: "#", icon: MessageSquare },
    { label: "Print / Download", href: "#", icon: Printer },
    { label: "Help & Support", href: "#", icon: HelpCircle },
  ];

  return (
    <aside className="w-full md:w-64 shrink-0 self-start md:sticky md:top-[216px] z-30">
      <div className="bg-white border-2 border-gray-200 rounded-xl p-3 shadow-xs md:max-h-[calc(100vh-232px)] md:overflow-y-auto">
        <div className="px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-gray-500 border-b border-gray-100 mb-2">
          Employee Portal
        </div>
        <nav className="flex flex-row md:flex-col overflow-x-auto md:overflow-visible gap-1 pb-1 md:pb-0 scrollbar-none">
          {navLinks.map((item) => {
            const isActive = item.label === activeItem;
            const Icon = item.icon;
            return (
              <a
                key={item.label}
                href={item.href}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition whitespace-nowrap ${
                  isActive
                    ? "active bg-primary text-white shadow-xs font-semibold"
                    : "text-gray-700 hover:bg-emerald-50 hover:text-primary"
                }`}
                onClick={(e) => {
                  e.preventDefault();
                }}
              >
                <Icon
                  className={`w-4 h-4 flex-shrink-0 ${isActive ? "text-white" : "text-gray-500"}`}
                />
                <span>{item.label}</span>
              </a>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
