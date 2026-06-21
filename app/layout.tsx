import type { Metadata } from "next";
import "./globals.css";
import { APP } from "@/lib/config";

export const metadata: Metadata = {
  title: `${APP.name} — Open Graph / Social Image Generator`,
  description: APP.tagline,
  openGraph: {
    title: `${APP.name} — Open Graph / Social Image Generator`,
    description: APP.tagline,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${APP.name} — Open Graph / Social Image Generator`,
    description: APP.tagline,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&family=Poppins:wght@400;600;700;800&family=Montserrat:wght@400;600;700;800&family=Playfair+Display:wght@600;700;800&family=Roboto+Mono:wght@400;500;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
