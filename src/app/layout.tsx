import type { Metadata } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: "User Portal | IdP Platform",
  description: "User registration and account management portal.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-dvh bg-[radial-gradient(circle_at_20%_0%,rgba(37,99,235,0.14),transparent_28rem),linear-gradient(180deg,#ffffff_0%,#f8fafc_100%)] text-portal-ink antialiased">
        {children}
      </body>
    </html>
  );
}
