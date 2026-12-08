import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.airtrendz.co.in"),
  title: "ATPL | Digital Company Profile",
  description:
    "Air Trendz Private Limited — interactive digital company profile and 3D flipbook brochure.",
  openGraph: {
    title: "ATPL | Digital Company Profile",
    description: "Advanced HVAC solutions for modern infrastructure.",
    type: "website",
    images: [
      {
        url: "/brochure-assets/embedded-02.webp",
        width: 1600,
        height: 1200,
        alt: "ATPL Digital Company Profile",
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={inter.variable}>{children}</body>
    </html>
  );
}
