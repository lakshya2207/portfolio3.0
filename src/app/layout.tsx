import type { Metadata } from "next";
import {
  Caveat,
  Geist,
  Geist_Mono,
  Kalam,
  Patrick_Hand,
  Shadows_Into_Light,
} from "next/font/google";
import { ThemeSync } from "@/components/os/ThemeSync";
import { profile } from "@/content/profile";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// A small set of handwriting-style fonts for the Visitors' Gallery postcard
// composer's write step (SRS 7.11-adjacent — a cosmetic touch, not new
// copy). Mapped to css vars by id in POSTCARD_FONTS (src/lib/schemas/postcard.ts).
const caveat = Caveat({ variable: "--font-caveat", subsets: ["latin"] });
const patrickHand = Patrick_Hand({
  variable: "--font-patrick",
  weight: "400",
  subsets: ["latin"],
});
const kalam = Kalam({
  variable: "--font-kalam",
  weight: "400",
  subsets: ["latin"],
});
const shadowsIntoLight = Shadows_Into_Light({
  variable: "--font-shadows",
  weight: "400",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: profile.name,
  description: profile.headline,
  openGraph: {
    title: profile.name,
    description: profile.headline,
    url: SITE_URL,
    type: "profile",
  },
};

// Person structured data (SRS section 13). Reads the same content/ data as
// the rest of the site, so it only needs updating in one place.
const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  jobTitle: profile.headline,
  url: SITE_URL,
  email: profile.email,
  sameAs: Object.values(profile.socials).filter(Boolean),
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="panes"
      className={`${geistSans.variable} ${geistMono.variable} ${caveat.variable} ${patrickHand.variable} ${kalam.variable} ${shadowsIntoLight.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        {/* JSON-LD has to be rendered as a literal <script> body; the
            content is our own typed data, not user input. */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        <ThemeSync />
        {children}
      </body>
    </html>
  );
}
