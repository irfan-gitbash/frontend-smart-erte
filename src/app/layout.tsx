import type { Metadata } from "next";
import { Toaster } from "react-hot-toast";
import "./globals.css";
import Providers from "@/components/providers";

export const metadata: Metadata = {
  title: "ERTE - Cerdas Kelola Ruang Tinggal",
  description: "Sistem Manajemen RT/RW Cerdas",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body>
        <Providers>
          {children}
          <Toaster position="top-right" />
        </Providers>
      </body>
    </html>
  );
}
