import "@/app/globals.css";
import { Inter } from "next/font/google";

const inter = Inter({ subsets: ["latin"], display: "swap" });

export const metadata = {
  title: "WhatsApp Reply AI Agent",
  description: "Autonomous WhatsApp auto-responder without API keys."
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.className}>
      <body className="bg-wa-dark text-white min-h-screen">{children}</body>
    </html>
  );
}
