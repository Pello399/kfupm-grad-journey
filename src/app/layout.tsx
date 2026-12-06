import type { Metadata } from "next";
import { IBM_Plex_Sans_Arabic } from "next/font/google";
import "./globals.css";

const ibmArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-arabic",
});

export const metadata: Metadata = {
  title: "رحلة الخريج الرقمية — الدفعة 57 | KFUPM",
  description: "الرحلة الإرشادية التفاعلية لحفل تخرج الدفعة 57 بجامعة الملك فهد للبترول والمعادن",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" className={ibmArabic.variable}>
      <body className="font-sans antialiased bg-[#F8F7FC] text-[#1E132E]">
        {children}
      </body>
    </html>
  );
}