import type { Metadata } from "next";
import { Montserrat } from "next/font/google";
import "./globals.css";

const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-montserrat",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Dual-Rhythm Architecture™ — Structural Leadership Control System",
  description:
    "The Stability Triad Model™ for Sustainable Performance in an AI-Driven World. A Structural Leadership Operating Paradigm for Direct CEO Use.",
  keywords: [
    "Dual-Rhythm Architecture",
    "The OSS Index",
    "Organizational Stability",
    "Executive Governance",
    "Structural Leadership",
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={montserrat.variable}>
      <body className="min-h-screen bg-bg font-sans text-fg antialiased">
        {children}
      </body>
    </html>
  );
}
