import { serializeJsonLd } from '@/lib/content';
import { socialLinks } from '@/lib/social-links';
import type { Metadata } from "next";
import "./globals.css";
import LenisProvider from "@/components/lenis-provider";
import SiteCursor from "@/components/site-cursor";

export const metadata: Metadata = {
  metadataBase: new URL('https://diljithh.vercel.app'),
  title: "Diljith — Full Stack & Flutter Developer",
  description: "Portfolio of Diljith, full-stack and Flutter developer specializing in mobile apps, AI tools, and digital products.",
  keywords: ["Diljith", "Flutter Developer", "Full Stack Developer", "Portfolio", "AI Tools", "Vercel"],
  verification: {
    google: "BzTzpm3G00G8eFY34qGH8WbFb4reMfLNt0e1VpyMqek",
  },
  alternates: {
    canonical: "https://diljithh.vercel.app",
  },
  robots: {
    index: true,
    follow: true,
    nocache: false,
  },
  openGraph: {
    title: "Diljith — Developer Portfolio",
    description: "Portfolio of Diljith, full-stack and Flutter developer specializing in mobile apps, AI tools, and digital products.",
    type: "website",
    images: [
      {
        url: "/thumbnail.png",
        width: 1200,
        height: 630,
        alt: "Diljith — Developer Portfolio",
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    "name": "Diljith",
    "url": "https://diljithh.vercel.app",
    "jobTitle": "Full Stack Developer",
    "description": "Flutter and Python developer creating AI-integrated apps and automation tools.",
    "sameAs": socialLinks.map(({ href }) => href)
  };

  return (
    <html lang="en">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
        />
      </head>
      <body
        className="antialiased"
      >
        <LenisProvider>
          {children}
          <SiteCursor />
        </LenisProvider>
      </body>
    </html>
  );
}
