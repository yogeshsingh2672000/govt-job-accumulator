import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Govt Job Tracker",
  description: "Minimal Phase 1 UI for scraped Indian government job notifications.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
