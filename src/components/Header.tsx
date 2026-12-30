"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, Phone } from "lucide-react";

interface HeaderProps {
  currentUser?: { username: string; role: string } | null;
}

const NAV_ITEMS = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "#" },
  { label: "Budget", href: "#" },
  { label: "Codes and Rules", href: "#" },
  { label: "RTI", href: "#" },
  { label: "Govt Orders and Circulars", href: "#" },
  { label: "Downloads", href: "#" },
  {
    label: "Media",
    href: "#",
    children: [
      { label: "Photo Gallery", href: "#" },
      { label: "Video Gallery", href: "#" },
    ],
  },
  { label: "Contact Us", href: "#" },
];

export default function Header({ currentUser }: HeaderProps) {
  const router = useRouter();
  const [user, setUser] = useState(currentUser || null);
  const [mediaOpen, setMediaOpen] = useState(false);

  useEffect(() => {
    if (!currentUser) {
      fetch("/api/auth/me")
        .then((res) => res.json())
        .then((data) => {
          if (data?.user) {
            setUser(data.user);
          }
        })
        .catch(() => { });
    }
  }, [currentUser]);

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50 w-full">
      {/* Top Banner Row: Pure Scalable Proportional Banner locked to exact 1280x170 geometry */}
      <div className="relative w-full bg-white border-b border-gray-200 overflow-hidden">
        {/* Proportional Scalable SVG Banner: Preserves exact test_screen_1280_v2 proportions on all screen sizes */}
        <svg
          viewBox="0 0 1280 170"
          className="w-full h-auto max-h-[220px] block select-none"
          preserveAspectRatio="xMidYMid meet"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            {/* Organic Vector Gradient Swooshes */}
            <linearGradient id="orgWave1" x1="0%" y1="0%" x2="100%" y2="80%">
              <stop offset="0%" stopColor="#30906c" stopOpacity="0.82" />
              <stop offset="35%" stopColor="#4fb08b" stopOpacity="0.50" />
              <stop offset="70%" stopColor="#9ad4bd" stopOpacity="0.20" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="orgWave2" x1="0%" y1="20%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#4fb08b" stopOpacity="0.40" />
              <stop offset="50%" stopColor="#d1ede2" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="orgBotLine" x1="0%" y1="100%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#30906c" stopOpacity="0.72" />
              <stop offset="40%" stopColor="#4fb08b" stopOpacity="0.42" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>

            {/* Smooth left-edge fade mask for Secretariat Palace */}
            <linearGradient id="palaceFadeMask" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
              <stop offset="15%" stopColor="#ffffff" stopOpacity="0.3" />
              <stop offset="35%" stopColor="#ffffff" stopOpacity="1" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="1" />
            </linearGradient>
            <mask id="palaceMask">
              <rect x="576" y="0" width="704" height="170" fill="url(#palaceFadeMask)" />
            </mask>
          </defs>

          {/* 1. Organic Vector Gradient Swooshes (Left & Edges) */}
          <path d="M 0,0 L 260,0 C 160,35 60,95 0,170 Z" fill="url(#orgWave1)" />
          <path d="M 0,0 L 380,0 C 220,50 100,120 0,140 Z" fill="url(#orgWave2)" />
          <path d="M 0,166 C 120,158 260,164 450,170 L 0,170 Z" fill="url(#orgBotLine)" />

          {/* 2. Generated High-Res Secretariat Palace Building (Right 55%, Smooth Left Fade) */}
          <g mask="url(#palaceMask)">
            <image
              href="/secretariat_palace_full_hires.png"
              x="576"
              y="0"
              width="704"
              height="170"
              preserveAspectRatio="xMaxYMid slice"
            />
          </g>

          {/* 3. Real Vector Typography for Department Identity */}
          <g transform="translate(42, 62)">
            <a href="/" className="cursor-pointer">
              <text
                x="0"
                y="0"
                fontFamily="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
                fontWeight="900"
                fontSize="20.5"
                fill="#30906c"
                letterSpacing="-0.2"
              >
                ROADS AND BUILDINGS DEPARTMENT
              </text>
              <text
                x="0"
                y="27"
                fontFamily="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
                fontWeight="800"
                fontSize="14"
                fill="#30906c"
                letterSpacing="1.6"
              >
                GOVERNMENT OF ANDHRA PRADESH
              </text>
              <text
                x="0"
                y="52"
                fontFamily="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
                fontWeight="600"
                fontSize="11.5"
                fill="#246f53"
                letterSpacing="0.3"
              >
                Planning | Construction | Maintenance | Public Works
              </text>
            </a>
          </g>

          {/* 4. Real High-Res Andhra Pradesh District Map */}
          <image
            href="/ap_map_hires.png"
            x="428"
            y="17"
            width="105"
            height="135"
            preserveAspectRatio="xMidYMid meet"
          />

          {/* 5. Real High-Res Government of Andhra Pradesh Emblem */}
          <image
            href="/ap_emblem_hires.png"
            x="550"
            y="27"
            width="115"
            height="115"
            preserveAspectRatio="xMidYMid meet"
          />
        </svg>

        {/* Top-Right Info Bar: Help Desk & Login/Logout floating above the sky */}
        <div className="absolute top-2 right-3 sm:top-2.5 sm:right-6 z-30 flex items-center gap-2 sm:gap-3 text-xs">
          <div className="hidden sm:flex items-center gap-1.5 text-gray-700 font-medium bg-white/90 backdrop-blur-xs px-2.5 py-1 rounded shadow-2xs border border-gray-100">
            <Phone className="w-3.5 h-3.5 text-primary" />
            <span className="text-[11px] sm:text-xs">
              Help Desk : <span className="font-bold text-gray-900">(0866) 2469901</span>
            </span>
          </div>
          {user ? (
            <button
              onClick={handleLogout}
              title="Logout"
              className="bg-primary hover:bg-primary-hover text-white text-xs font-semibold px-3 py-0.5 sm:px-3.5 sm:py-1 rounded shadow-xs transition cursor-pointer"
            >
              Logout
            </button>
          ) : (
            <Link
              href="/login"
              className="bg-primary hover:bg-primary-hover text-white text-xs font-semibold px-3 py-0.5 sm:px-3.5 sm:py-1 rounded shadow-xs transition inline-block"
            >
              Login
            </Link>
          )}
        </div>
      </div>

      {/* Header Navigation Bar */}
      <nav className="bg-primary text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between overflow-x-auto md:overflow-visible py-1.5 scrollbar-none text-xs sm:text-[13px] font-medium">
            <div className="flex items-center space-x-1 sm:space-x-2 whitespace-nowrap">
              {NAV_ITEMS.map((item) =>
                item.children ? (
                  <div
                    key={item.label}
                    className="relative"
                    onMouseEnter={() => setMediaOpen(true)}
                    onMouseLeave={() => setMediaOpen(false)}
                  >
                    <button
                      type="button"
                      onClick={() => setMediaOpen((prev) => !prev)}
                      aria-expanded={mediaOpen}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded hover:bg-white/15 transition cursor-pointer"
                    >
                      <span>{item.label}</span>
                      <ChevronDown className="w-3.5 h-3.5" />
                    </button>
                    {mediaOpen && (
                      <div className="absolute left-0 top-full pt-1 z-50 min-w-[160px]">
                        <div className="bg-white text-gray-800 rounded-md shadow-lg border border-gray-200 py-1">
                          {item.children.map((child) => (
                            <a
                              key={child.label}
                              href={child.href}
                              onClick={(e) => {
                                e.preventDefault();
                                setMediaOpen(false);
                              }}
                              className="block px-3.5 py-2 text-xs font-medium hover:bg-emerald-50 hover:text-primary transition"
                            >
                              {child.label}
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <a
                    key={item.label}
                    href={item.href}
                    onClick={(e) => e.preventDefault()}
                    className="px-2.5 py-1 rounded hover:bg-white/15 transition"
                  >
                    {item.label}
                  </a>
                )
              )}
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
}
