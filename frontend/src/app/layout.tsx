import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_Arabic } from "next/font/google";
import { SmoothScroll } from "@/components/animations/SmoothScroll";
import "./globals.css";

const font = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: { default: "التسجيل | جائزة مدن للتميز الصناعي", template: "%s | جائزة مدن للتميز الصناعي" },
  description: "منصة التسجيل الرسمية في حفل جائزة مدن للتميز الصناعي — النسخة الثانية.",
};

export const viewport: Viewport = {
  themeColor: "#0b2340",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // To add English later: set lang/dir from the active locale (en → ltr).
    <html lang="ar" dir="rtl" className={font.variable}>
      <body>
        <a href="#main" className="skip-link">تخطي إلى المحتوى</a>
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}
