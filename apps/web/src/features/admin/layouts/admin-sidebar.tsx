"use client";

import * as React from "react";

import { NavUser } from "@/components/dashboard/nav-user";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { PiBuilding } from "react-icons/pi";
import { useUserDetails } from "./get-user-details";

import {
  IconBox,
  IconUserSearch,
  IconBuilding,
  IconShoppingCart,
} from "@tabler/icons-react";
import { AdminSidebarNavGroup } from "./sidebar-nav";

const data = {
  main: [
    { name: "Leads", icon: IconUserSearch, url: "/admin/lead" },
    { name: "Orders", icon: IconShoppingCart, url: "/admin/orders" },
    { name: "Products", icon: IconBox, url: "/admin/product" },
    { name: "Warehouses", icon: IconBuilding, url: "/admin/warehouse" },
  ],
};

export function AdminSidebar({
  ...props
}: React.ComponentProps<typeof Sidebar>) {
  const user = useUserDetails();
  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="data-[slot=sidebar-menu-button]:!p-1.5"
            >
              <div>
                <div className="bg-primary text-primary-foreground flex size-6 items-center justify-center rounded">
                  <PiBuilding className="size-4" />
                </div>

                <span className="text-base font-semibold font-heading">
                  {`Wisby Admin`}
                </span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <AdminSidebarNavGroup
          title="Management"
          items={data.main}
          defaultOpen={true}
        />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
    </Sidebar>
  );
}
