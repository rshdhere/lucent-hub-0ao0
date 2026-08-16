import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "lucent-hub-0ao0",
  description: "make me a tic-tac-toe app using nextjs",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
