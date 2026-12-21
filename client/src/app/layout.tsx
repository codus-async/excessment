import type { Metadata } from "next";
import { DM_Sans, Inter, JetBrains_Mono, Montserrat } from "next/font/google";
import { ToastProvider } from "@/components/toast";
import "./globals.css";

const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-montserrat-face",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans-face",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter-face",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono-face",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Examination Management System",
    template: "%s · Examination Management System",
  },
  description:
    "Examination management for scheduling, marking and moderation — a high-trust academic governance system.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${montserrat.variable} ${dmSans.variable} ${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body
        suppressHydrationWarning
        className="flex min-h-full flex-col bg-canvas font-sans text-ink"
      >
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
