import type { Metadata } from "next";
import "./globals.css";
import Nav from "@/components/Nav";
import PrivyWrapper from "@/components/PrivyWrapper";

export const metadata: Metadata = {
  title: "CreatorOS — Build & Monetize Composable AI Agents",
  description: "Build CAP-compliant AI agents once. Run them on demand. List them on the CROO Agent Store to earn USDC on-chain.",
  openGraph: {
    title: "CreatorOS",
    description: "Build once. Run forever. Earn on-chain with CROO.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link href="https://fonts.googleapis.com/icon?family=Material+Icons+Outlined" rel="stylesheet" />
      </head>
      <body style={{ position: "relative", zIndex: 1 }}>
        <PrivyWrapper>
          <Nav />
          <main style={{ position: "relative", zIndex: 1 }}>
            {children}
          </main>
        </PrivyWrapper>
      </body>
    </html>
  );
}
