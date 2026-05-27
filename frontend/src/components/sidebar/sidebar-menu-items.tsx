"use client";

import { Headphones, Home, Mic2 } from "lucide-react";
import { usePathname } from "next/navigation";
import { SidebarMenuButton, SidebarMenuItem } from "../ui/sidebar";

const items = [
  {
    title: "Home",
    url: "/",
    icon: Home,
    description: "What's playing",
  },
  {
    title: "Discover",
    url: "/discover",
    icon: Headphones,
    description: "Community tracks",
  },
  {
    title: "Create",
    url: "/create",
    icon: Mic2,
    description: "Generate music",
  },
];

export default function SidebarMenuItems() {
  const path = usePathname();

  return (
    <>
      {items.map((item) => {
        const active = path === item.url;
        return (
          <SidebarMenuItem key={item.title}>
            <SidebarMenuButton
              asChild
              isActive={active}
              className={`group relative h-12 overflow-hidden rounded-md px-3 transition-all duration-400 ripple-click
                ${active
                  ? "nav-active"
                  : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"
                }
              `}
            >
              <a href={item.url} className="flex items-center gap-3">
                <span
                  className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded transition-all duration-400 ${
                    active
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "bg-accent text-muted-foreground group-hover:text-foreground"
                  }`}
                >
                  <item.icon className="h-4 w-4" strokeWidth={active ? 2.5 : 2} />
                </span>

                <div className="flex flex-col leading-none">
                  <span className={`text-[13px] font-semibold tracking-wide ${active ? "text-primary" : ""}`}>
                    {item.title}
                  </span>
                  <span className="text-[10px] text-muted-foreground/60 tracking-wide">
                    {item.description}
                  </span>
                </div>

                {active && (
                  <div className="absolute right-2.5 top-1/2 -translate-y-1/2 h-1.5 w-1.5 rounded-full bg-primary live-dot" />
                )}
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        );
      })}
    </>
  );
}
