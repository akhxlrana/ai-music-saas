"use server";

import { UserButton } from "@daveyplate/better-auth-ui";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
} from "../ui/sidebar";
import { Credits } from "./credits";
import SidebarMenuItems from "./sidebar-menu-items";
import { User } from "lucide-react";
import Upgrade from "./upgrade";

export async function AppSidebar() {
  return (
    <Sidebar className="border-r border-sidebar-border">
      <SidebarContent>
        <SidebarGroup>
          {/* ── Logo / Wordmark ── */}
          <div className="mt-6 mb-8 flex flex-col px-4">
            {/* Brand mark */}
            <div className="flex items-center gap-3">
              <div className="relative flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground shadow-md overflow-hidden">
                {/* Inner shine */}
                <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent pointer-events-none" />
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="h-5 w-5 relative z-10"
                  aria-hidden="true"
                >
                  <path d="M9 3v10.55A4 4 0 1 0 11 17V7h4V3H9Z" />
                </svg>
              </div>

              <div className="flex flex-col leading-none">
                <span className="text-base font-black tracking-widest uppercase text-foreground">
                  Beat
                </span>
                <span className="text-[10px] font-bold tracking-[0.25em] text-muted-foreground uppercase">
                  Studio
                </span>
              </div>

              <div className="ml-auto flex items-center gap-1.5">
                <div className="live-dot h-[7px] w-[7px] rounded-full bg-primary" />
                <span className="text-[9px] font-semibold uppercase tracking-[0.18em] text-primary">
                  Live
                </span>
              </div>
            </div>

            {/* Thin separator line */}
            <div className="mt-6 h-px bg-sidebar-border" />
          </div>

          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItems />
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="space-y-3 pb-4">
        {/* Separator */}
        <div className="h-px bg-sidebar-border mx-3" />

        {/* Credits pill */}
        <div className="flex items-center justify-between px-3">
          <Credits />
          <Upgrade />
        </div>

        <UserButton
          variant="outline"
          additionalLinks={[
            {
              label: "Customer Portal",
              href: "/customer-portal",
              icon: <User />,
            },
          ]}
        />
      </SidebarFooter>
    </Sidebar>
  );
}
