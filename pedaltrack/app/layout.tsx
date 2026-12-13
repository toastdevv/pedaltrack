import type { Metadata } from "next";
import {
  BBH_Bartle,
  Geist,
  Geist_Mono,
  IBM_Plex_Sans,
  Space_Grotesk,
} from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { ThemeProvider } from "@/components/theme-provider";

const bbhBartleBrand = BBH_Bartle({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-brand",
  adjustFontFallback: false,
});

const spaceGroteskHeading = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-heading",
});

const ibmPlexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "PedalTrack",
  description: "Rent a bike in Ifrane in 5 minutes.",
  icons: {
    icon: "/icon.svg",
  },
};

const COLOR_SCHEME_INIT_SCRIPT = `(function(){try{var s=localStorage.getItem("pedaltrack-color-scheme");var m=document.querySelector('meta[name="color-scheme"]');var r=document.documentElement;if(s==="dark"||s==="light"){if(m)m.content=s;r.classList.add(s);r.classList.remove(s==="dark"?"light":"dark");}else{if(m)m.content="light dark";r.classList.remove("dark","light");}}catch(e){}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "h-full antialiased",
        geistSans.variable,
        geistMono.variable,
        "font-sans",
        ibmPlexSans.variable,
        spaceGroteskHeading.variable,
        bbhBartleBrand.variable
      )}
    >
      <head>
        <meta name="color-scheme" content="light dark" />
        <script
          dangerouslySetInnerHTML={{ __html: COLOR_SCHEME_INIT_SCRIPT }}
        />
      </head>
      <body className="min-h-full bg-background text-foreground selection:bg-primary/30 selection:text-foreground">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
