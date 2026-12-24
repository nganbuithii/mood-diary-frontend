import type { Metadata } from "next";
import { Dancing_Script, Herr_Von_Muellerhoff, Literata, Manrope } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import { THEME_INIT_SCRIPT } from "@/lib/theme";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin", "vietnamese"],
});

const literata = Literata({
  variable: "--font-literata",
  subsets: ["latin", "vietnamese"],
});

const signature = Herr_Von_Muellerhoff({
  variable: "--font-herr-von-muellerhoff",
  weight: "400",
  subsets: ["latin"],
});

const handwriting = Dancing_Script({
  variable: "--font-dancing-script",
  subsets: ["latin", "vietnamese"],
});

export const metadata: Metadata = {
  title: {
    default: "Mood Diary",
    template: "%s · Mood Diary",
  },
  description: "A private diary for how each day feels. When you need them, your own words come back to you.",
  applicationName: "Mood Diary",
  openGraph: {
    type: "website",
    siteName: "Mood Diary",
    title: "Mood Diary",
    description: "A private diary for how each day feels. When you need them, your own words come back to you.",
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
      className={`${manrope.variable} ${literata.variable} ${signature.variable} ${handwriting.variable} h-full antialiased`}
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
