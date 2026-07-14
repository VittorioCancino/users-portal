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
      <body className="min-h-dvh bg-portal-background bg-[radial-gradient(circle_at_20%_0%,rgba(57,190,248,0.10),transparent_28rem),linear-gradient(180deg,#020617_0%,#091a30_100%)] text-portal-ink antialiased">
        {children}
      </body>
    </html>
  );
}
