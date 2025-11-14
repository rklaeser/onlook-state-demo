import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Onlook State Management Demo",
  description: "Visual-to-code translation demo inspired by Onlook",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
