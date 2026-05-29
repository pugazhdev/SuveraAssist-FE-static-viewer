import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SuveraAssist — Shared Meeting",
  description: "View a shared meeting from SuveraAssist.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
