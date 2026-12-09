import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { portfolioData } from "@/data/portfolio";
import { SmoothScrollProvider } from "@/components/providers/SmoothScrollProvider";
import { AnalyticsTracker } from "@/components/analytics/AnalyticsTracker";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#09090b",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: `${portfolioData.name} — ${portfolioData.role}`,
  description: portfolioData.shortBio,
  keywords: [
    "ZYAD NASR",
    "Full-Stack Developer",
    "Software Engineer",
    "TypeScript",
    "Next.js",
    "React",
    "Node.js",
    "Portfolio",
  ],
  authors: [{ name: portfolioData.name, url: "https://github.com/zyadnasr" }],
  creator: portfolioData.name,
  openGraph: {
    type: "website",
    locale: "en_US",
    title: `${portfolioData.name} — ${portfolioData.role}`,
    description: portfolioData.shortBio,
    siteName: `${portfolioData.monogram} Portfolio`,
  },
  twitter: {
    card: "summary_large_image",
    title: `${portfolioData.name} — ${portfolioData.role}`,
    description: portfolioData.shortBio,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: portfolioData.name,
    jobTitle: portfolioData.role,
    description: portfolioData.shortBio,
    address: {
      "@type": "PostalAddress",
      addressCountry: portfolioData.location,
    },
    sameAs: portfolioData.socials.map((s) => s.href),
    knowsAbout: portfolioData.skills,
  };

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} dark`}
    >
      <body className="min-h-screen bg-[#09090B] text-[#F4F1EA] antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-[6px] focus:bg-[#3B82F6] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
        >
          Skip to main content
        </a>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        <SmoothScrollProvider>{children}</SmoothScrollProvider>
        <AnalyticsTracker />
      </body>
    </html>
  );
}
