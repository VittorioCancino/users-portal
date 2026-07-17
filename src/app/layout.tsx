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
      <body className="min-h-dvh bg-portal-background bg-[radial-gradient(circle_at_20%_0%,rgba(14,226,231,0.12),transparent_28rem),linear-gradient(180deg,#393C92_0%,#32327B_32%,#130F39_100%)] text-portal-ink antialiased">
        {children}
      </body>
    </html>
  );
}
