import type { Metadata } from "next";
import { IBM_Plex_Sans, IBM_Plex_Mono, Newsreader } from "next/font/google";
import "./globals.css";

const plex = IBM_Plex_Sans({
  variable: "--font-plex",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
});

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "https://screenfix.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "ScreenFix — Show me what broke.",
    template: "%s · ScreenFix",
  },
  description:
    "Upload a screenshot or short screen recording of a computer problem. Get numbered repair steps with marked-up frames.",
  applicationName: "ScreenFix",
  keywords: [
    "screenshot tech support",
    "Windows troubleshooting",
    "screen recording repair steps",
    "visual IT help",
  ],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "ScreenFix",
    title: "ScreenFix — Show me what broke.",
    description:
      "Upload a screenshot or short screen recording. Get numbered repair steps with boxes on the frame.",
    images: [{ url: "/mark.svg", width: 64, height: 64, alt: "ScreenFix" }],
  },
  twitter: {
    card: "summary",
    title: "ScreenFix — Show me what broke.",
    description:
      "Upload a screenshot or short screen recording. Get numbered repair steps with boxes on the frame.",
    images: ["/mark.svg"],
  },
  alternates: { canonical: siteUrl },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${plex.variable} ${plexMono.variable} ${newsreader.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col grid-bg">{children}</body>
    </html>
  );
}
