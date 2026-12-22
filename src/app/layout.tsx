import type { Metadata } from "next";
import { Cormorant_Garamond, Dancing_Script, Manrope } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import { THEME_INIT_SCRIPT } from "@/lib/theme";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin", "vietnamese"],
});

const cormorant = Cormorant_Garamond({
  weight: ["500", "600", "700"],
  variable: "--font-cormorant",
  subsets: ["latin", "vietnamese"],
});

const dancingScript = Dancing_Script({
  variable: "--font-dancing-script",
  subsets: ["latin", "vietnamese"],
});

export const metadata: Metadata = {
  title: {
    default: "Mood Diary",
    template: "%s · Mood Diary",
  },
  description: "A warm little journal for how each day feels, and letters to the people you love.",
  applicationName: "Mood Diary",
  openGraph: {
    type: "website",
    siteName: "Mood Diary",
    title: "Mood Diary",
    description: "A warm little journal for how each day feels, and letters to the people you love.",
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The inline script adds the "dark" class before React hydrates, so the server-rendered
    // class list never matches; suppressHydrationWarning silences that expected mismatch.
    <html
      lang="en"
      suppressHydrationWarning
      className={`${manrope.variable} ${cormorant.variable} ${dancingScript.variable} h-full antialiased`}
    >
      <head>
        {/* Runs before first paint so a dark-mode user never sees a flash of the light theme. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
