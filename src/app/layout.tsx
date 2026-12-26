import type { Metadata, Viewport } from "next";
import SiteChrome from "@/components/layout/SiteChrome";
import "./globals.css";

export const metadata: Metadata = {
  title: "The O' Apartments | Luxury in Ilaro",
  description:
    "Experience affordable luxury with flexible booking options and exceptional comfort that feels just like home in Ilaro, Ogun State.",
  icons: {
    icon: "/logo.png",
    apple: "/logo.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#0A3622",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: "The O' Apartments",
              url: "https://oapartment.com/",
              creator: {
                "@type": "Organization",
                name: "ORIVON EDGE LTD",
                url: "https://www.orivonedge.com/",
              },
            }),
          }}
        />
        <SiteChrome>{children}</SiteChrome>
      </body>
    </html>
  );
}
