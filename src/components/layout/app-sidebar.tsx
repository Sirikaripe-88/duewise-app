import { Link, useRouterState } from "@tanstack/react-router";
import { CalendarClock, CreditCard, LayoutDashboard, ReceiptText, Repeat } from "lucide-react";

import { usePayments } from "@/components/payments/payments-provider";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { upcomingWithin } from "@/lib/payments";

import { LogoMark } from "./logo";

export const NAV_ITEMS = [
  { title: "Dashboard", to: "/", icon: LayoutDashboard, count: null },
  { title: "Subscriptions", to: "/subscriptions", icon: Repeat, count: "subscription" },
  { title: "Bills", to: "/bills", icon: ReceiptText, count: "bill" },
  { title: "Instalments", to: "/instalments", icon: CreditCard, count: "instalment" },
  { title: "Upcoming Payments", to: "/upcoming", icon: CalendarClock, count: "upcoming" },
] as const;

export function AppSidebar() {
  const { setOpenMobile } = useSidebar();
  const { payments } = usePayments();
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  function countFor(key: (typeof NAV_ITEMS)[number]["count"]): number | null {
    if (key === null) return null;
    if (key === "upcoming") return upcomingWithin(payments, 30).length;
    return payments.filter((payment) => payment.category === key).length;
  }

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="px-3 py-4">
        <Link to="/" className="flex items-center gap-2.5" onClick={() => setOpenMobile(false)}>
          <LogoMark />
          <span className="text-lg font-extrabold tracking-tight text-foreground group-data-[collapsible=icon]:hidden">
            DueWise
          </span>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Overview</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {NAV_ITEMS.map((item) => {
                const count = countFor(item.count);
                return (
                  <SidebarMenuItem key={item.to}>
                    <SidebarMenuButton asChild isActive={pathname === item.to} tooltip={item.title} className="h-10 font-medium">
                      <Link to={item.to} onClick={() => setOpenMobile(false)}>
                        <item.icon />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                    {count !== null ? <SidebarMenuBadge className="top-2.5">{count}</SidebarMenuBadge> : null}
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="p-3 group-data-[collapsible=icon]:hidden">
        <div className="rounded-xl bg-sidebar-accent p-3 text-xs text-sidebar-accent-foreground">
          <p className="font-semibold">Demo mode</p>
          <p className="mt-0.5 opacity-80">You're viewing sample data. Nothing is saved yet.</p>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
