"use client"

import { ReactNode } from "react"

import AdminSidebar from "@/components/admin/AdminSidebar"
import AdminHeader from "@/components/admin/AdminHeader"
import { AdminSidebarProvider, useAdminSidebar } from "@/providers/AdminSidebarProvider"
import { AdminAccessProvider } from "@/providers/AdminAccessProvider"

type Props = {
  children: ReactNode
}

function AdminLayoutInner({ children }: Props) {
  const { collapsed, mobileOpen, closeMobile } = useAdminSidebar()

  return (
    <div className="admin min-h-screen bg-zinc-100 text-foreground overflow-x-hidden">
      <AdminSidebar />
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close menu"
          onClick={closeMobile}
          className="fixed inset-0 z-30 bg-black/40 lg:hidden no-print"
        />
      )}

      <div className={`${collapsed ? "lg:ml-20" : "lg:ml-72"} min-w-0 overflow-x-hidden transition-[margin] duration-200`}>
        <AdminHeader />
        <main className="p-3 md:p-6 overflow-x-hidden">
          {children}
        </main>
      </div>
    </div>
  )
}

export default function AdminLayout({
  children,
}: Props) {
  return (
    <AdminSidebarProvider>
      <AdminAccessProvider>
        <AdminLayoutInner>{children}</AdminLayoutInner>
      </AdminAccessProvider>
    </AdminSidebarProvider>
  )
}
