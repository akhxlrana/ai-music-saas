import "~/styles/globals.css";

import { type Metadata } from "next";
import { Outfit, Playfair_Display } from "next/font/google";
import { Providers } from "~/components/providers";
import { Toaster } from "~/components/ui/sonner";
import { CursorTrail } from "~/components/cursor-trail";

export const metadata: Metadata = {
  title: "Beat Studio — Sign In",
  description: "Create original AI-powered music in seconds.",
  icons: [{ rel: "icon", url: "/favicon.ico" }],
};

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit-sans",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
});

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${outfit.variable} ${playfair.variable}`} suppressHydrationWarning>
      <body className="flex min-h-svh flex-col">
        <Providers>
          <CursorTrail />
          {children}
          <Toaster />
        </Providers>
      </body>
    </html>
  );
}
