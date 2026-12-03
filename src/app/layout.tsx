import type { Metadata } from "next";
import {
  Space_Mono,
  Oswald,
  Bangers,
  Permanent_Marker,
  Space_Grotesk,
  IBM_Plex_Mono,
  Plus_Jakarta_Sans,
} from "next/font/google";
import Providers from "@/components/Providers";
import "./globals.css";

const spaceMono = Space_Mono({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
});

const oswald = Oswald({
  variable: "--font-manga-title",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  display: "swap",
});

const bangers = Bangers({
  variable: "--font-manga-action",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

const permanentMarker = Permanent_Marker({
  variable: "--font-manga-marker",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-cyber-display",
  subsets: ["latin"],
  weight: ["500", "700"],
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-mono-tech",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-editorial-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "AI AGENTATHON 2026 | Sri Eshwar College of Engineering",
  description:
    "AI AGENTATHON 2026 — A 1-day agentic AI hackathon on 28th January, 2026 at Sri Eshwar College of Engineering. Build Autonomous Agents, Multi-Agent Workflows, and Agentic UX.",
  openGraph: {
    title: "AI AGENTATHON 2026 | Sri Eshwar College of Engineering",
    description:
      "Join AI AGENTATHON 2026 on 28th January, 2026 at Sri Eshwar College of Engineering, Coimbatore.",
    type: "website",
    images: ["/opengraph.jpg"],
  },
  twitter: {
    card: "summary_large_image",
    title: "AI AGENTATHON 2026 — SECE",
    description:
      "28th January, 2026 at Sri Eshwar College of Engineering. Autonomous Agents, Multi-Agent Workflows & Agentic UX.",
    images: ["/opengraph.jpg"],
  },
  icons: {
    icon: "/favicon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${spaceMono.variable} ${oswald.variable} ${bangers.variable} ${permanentMarker.variable} ${spaceGrotesk.variable} ${ibmPlexMono.variable} ${plusJakarta.variable} antialiased`}
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
