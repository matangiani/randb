import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AP R&B Department",
  description: "Andhra Pradesh Roads and Buildings Department – Government of Andhra Pradesh.",
  icons: {
    icon: [
      { url: "/logo.png", type: "image/png" },
    ],
    apple: [
      { url: "/logo.png" },
    ],
    shortcut: ["/logo.png"],
  },
  keywords: [
    "AP R&B",
    "AP R&B Department",
    "Roads and Buildings Department",
    "Andhra Pradesh Roads and Buildings Department",
    "Government of Andhra Pradesh",
  ],
  authors: [{ name: "Government of Andhra Pradesh" }],
};

export const viewport: Viewport = {
  themeColor: "#30906c",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/logo.png" type="image/png" />
      </head>
      <body className="min-h-screen bg-white text-gray-900 antialiased flex flex-col font-sans">
        {children}
      </body>
    </html>
  );
}
