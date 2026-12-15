"use client"

import { createContext, useContext, useState, ReactNode } from "react"

interface AdminSidebarContextType {
  /** Desktop: the sidebar is shrunk to an icon rail. */
  collapsed: boolean
  /** Phones and tablets: the sidebar is slid in over the page. Closed by default. */
  mobileOpen: boolean
  toggle: () => void
  closeMobile: () => void
}

const AdminSidebarContext = createContext<AdminSidebarContextType>({
  collapsed: false,
  mobileOpen: false,
  toggle: () => {},
  closeMobile: () => {},
})

export function AdminSidebarProvider({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  function toggle() {
    // Must match Tailwind's `lg` breakpoint, which the sidebar and layout switch on.
    if (window.matchMedia("(min-width: 64rem)").matches) setCollapsed((c) => !c)
    else setMobileOpen((o) => !o)
  }

  return (
    <AdminSidebarContext.Provider
      value={{ collapsed, mobileOpen, toggle, closeMobile: () => setMobileOpen(false) }}
    >
      {children}
    </AdminSidebarContext.Provider>
  )
}

export function useAdminSidebar() {
  return useContext(AdminSidebarContext)
}
