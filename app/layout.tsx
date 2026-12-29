import type { Metadata, Viewport } from "next";
import { Cinzel, Quicksand } from "next/font/google";
import { Disclaimer } from "@/components/Disclaimer";
import { DustFall } from "@/components/DustFall";
import { Nav } from "@/components/Nav";
import "./globals.css";

const quicksand = Quicksand({ subsets: ["latin"], variable: "--font-quicksand" });
const cinzel = Cinzel({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-cinzel" });

const TITLE = "Luna's Dust Jar: How DUST works on Neverland";
const DESCRIPTION = "Claim it, lock it, spend it or leave early: play with a jar of DUST and see what each choice does. Read-only, no wallet connection.";

// Tints the browser bar on phones to match the night-purple backdrop.
export const viewport: Viewport = { themeColor: "#12002c" };

// On Vercel this is the project's own address, so link previews work without setup.
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const metadata: Metadata = {
  metadataBase: new URL(host ? `https://${host}` : "http://localhost:3000"),
  title: { default: TITLE, template: "%s | Luna's Dust Jar" },
  description: DESCRIPTION,
  openGraph: { type: "website", siteName: "Luna's Dust Jar", title: TITLE, description: DESCRIPTION },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${quicksand.variable} ${cinzel.variable}`}>
      {/* Browser extensions (e.g. ColorZilla) add attributes to <body> before React loads. */}
      <body className="font-sans antialiased" suppressHydrationWarning>
        <div className="relative isolate overflow-x-clip pb-24 md:pb-0">
          <DustFall />
          <Nav />
          {children}
          <Disclaimer />
        </div>
      </body>
    </html>
  );
}
