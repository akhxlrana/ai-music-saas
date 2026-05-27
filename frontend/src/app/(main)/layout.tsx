import "~/styles/globals.css";

import { type Metadata } from "next";
import { Outfit, Playfair_Display } from "next/font/google";
import { Providers } from "~/components/providers";
import { Toaster } from "~/components/ui/sonner";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "~/components/ui/sidebar";
import { AppSidebar } from "~/components/sidebar/app-sidebar";
import { Separator } from "~/components/ui/separator";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
} from "~/components/ui/breadcrumb";
import BreadcrumbPageClient from "~/components/sidebar/breadcrumb-page-client";
import SoundBar from "~/components/sound-bar";
import { ThemeToggle } from "~/components/theme-toggle";
import { CursorTrail } from "~/components/cursor-trail";

export const metadata: Metadata = {
  title: "Beat Studio — AI Music Generation",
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
      <body>
        <Providers>
          <div className="min-h-screen">
            <CursorTrail />
            <SidebarProvider>
              <AppSidebar />
              <SidebarInset className="flex h-screen flex-col">
                {/* ── Frosted-glass header ── */}
                <header className="glass-panel sticky top-0 z-10 border-b border-border/30 px-4 py-2">
                  <div className="flex shrink-0 grow items-center gap-2">
                    <SidebarTrigger className="-ml-1 text-muted-foreground hover:text-primary transition-colors duration-200" />
                    <Separator
                      orientation="vertical"
                      className="mr-2 data-[orientation=vertical]:h-4 opacity-40"
                    />
                    <Breadcrumb>
                      <BreadcrumbList>
                        <BreadcrumbItem>
                          <BreadcrumbPageClient />
                        </BreadcrumbItem>
                      </BreadcrumbList>
                    </Breadcrumb>

                    {/* Right side */}
                    <div className="ml-auto">
                      <ThemeToggle />
                    </div>
                  </div>
                </header>

                <main className="flex-1 overflow-y-auto">{children}</main>
                <SoundBar />
              </SidebarInset>
            </SidebarProvider>
            <Toaster />
          </div>
        </Providers>
      </body>
    </html>
  );
}
