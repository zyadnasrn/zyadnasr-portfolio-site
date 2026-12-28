import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Caveat, IBM_Plex_Mono, IBM_Plex_Sans, IBM_Plex_Sans_Arabic } from "next/font/google";
import "./globals.css";
import { portfolioData } from "@/data/portfolio";
import { SmoothScrollProvider } from "@/components/providers/SmoothScrollProvider";
import { Analytics } from "@vercel/analytics/react";

const siteUrl = "https://zyadnasr-portfolio-site.vercel.app";

const plexSans = IBM_Plex_Sans({
  variable: "--font-plex-sans",
  subsets: ["latin"],
  display: "swap",
});

const plexSansArabic = IBM_Plex_Sans_Arabic({
  variable: "--font-plex-sans-arabic",
  subsets: ["arabic"],
  weight: "400",
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

const heroDisplay = Bricolage_Grotesque({
  variable: "--font-hero-display",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const heroScript = Caveat({
  variable: "--font-hero-script",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#F3F3EF",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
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
  icons: {
    icon: "/favicon.png",
    apple: "/favicon.png",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    title: `${portfolioData.name} — ${portfolioData.role}`,
    description: portfolioData.shortBio,
    siteName: `${portfolioData.monogram} Portfolio`,
    url: siteUrl,
    images: [{ url: "/avatar.png", width: 512, height: 512, alt: `${portfolioData.name} portrait` }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${portfolioData.name} — ${portfolioData.role}`,
    description: portfolioData.shortBio,
    images: ["/avatar.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
  alternates: { canonical: "/" },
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
      suppressHydrationWarning
      data-scroll-behavior="smooth"
      className={`${plexSans.variable} ${plexSansArabic.variable} ${plexMono.variable} ${heroDisplay.variable} ${heroScript.variable}`}
    >
      <body className="min-h-screen bg-[#F3F3EF] text-[#0B0C0D] antialiased">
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
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: `${portfolioData.name} Portfolio`,
              url: siteUrl,
              author: { "@type": "Person", name: portfolioData.name },
            }),
          }}
        />
        <SmoothScrollProvider>{children}</SmoothScrollProvider>
        <Analytics />
      </body>
    </html>
  );
}
