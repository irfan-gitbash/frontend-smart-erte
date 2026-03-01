"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useSidebarStore } from "@/lib/store";
import {
  LayoutDashboard,
  Users,
  Receipt,
  Wallet,
  Landmark,
  Newspaper,
  Phone,
  MessageSquare,
  Settings,
  Menu,
} from "lucide-react";

const menuItems = [
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Warga",
    href: "/members",
    icon: Users,
  },
  {
    title: "Iuran Rutin",
    href: "/bills",
    icon: Receipt,
  },
  {
    title: "Saldo Kas",
    href: "/cash-balance",
    icon: Wallet,
  },
  {
    title: "Tarik Dana",
    href: "/withdrawals",
    icon: Landmark,
  },
  {
    title: "Berita & Kegiatan",
    href: "/news",
    icon: Newspaper,
  },
  {
    title: "Nomor Penting",
    href: "/important-numbers",
    icon: Phone,
  },
  {
    title: "Lapor RT",
    href: "/tickets",
    icon: MessageSquare,
  },
  {
    title: "Pengaturan",
    href: "/settings",
    icon: Settings,
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { isCollapsed, setCollapsed, isOpen, setOpen } = useSidebarStore();

  const handleToggle = () => {
    setCollapsed(!isCollapsed);
  };

  // Close sidebar when clicking outside on mobile
  const handleOverlayClick = () => {
    if (window.innerWidth < 1024) {
      setOpen(false);
    }
  };

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden transition-opacity duration-300"
          onClick={handleOverlayClick}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <nav
        className={cn(
          "l-navbar fixed left-0 top-0 z-40 h-screen bg-primary transition-all duration-300 overflow-hidden",
          // Desktop: collapsed or expanded
          isCollapsed ? "lg:w-[68px]" : "lg:w-60",
          // Mobile: always full width when open
          "w-60",
          // Mobile visibility - add 'show' class for CSS compatibility
          isOpen && "show",
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
        )}
        id="nav-bar"
      >
        <div className="nav h-full flex flex-col">
          {/* Logo */}
          <Link
            href="/dashboard"
            className="nav_logo flex items-center gap-3 h-16 px-4 border-b border-white/10"
          >
            <Image
              src="/img/logo-img-white.png"
              alt="ERTE Logo"
              width={30}
              height={30}
              className="flex-shrink-0"
            />
            {/* Always show on mobile, conditional on desktop */}
            <Image
              src="/img/logo-text-white.png"
              alt="ERTE"
              width={80}
              height={24}
              className={cn("h-6 w-auto", isCollapsed && "lg:hidden")}
            />
          </Link>

          {/* Navigation Links */}
          <div className="nav_list flex-1 py-4 px-3 space-y-1 overflow-y-auto">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                pathname === item.href || pathname.startsWith(item.href + "/");

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "nav_link flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200",
                    "text-white/80 hover:text-white hover:bg-white/10",
                    isActive && "bg-white/20 text-white font-medium",
                    isCollapsed && "lg:justify-center lg:px-2",
                  )}
                  title={isCollapsed ? item.title : undefined}
                  onClick={() => {
                    // Close sidebar on mobile after clicking
                    if (window.innerWidth < 1024) {
                      setOpen(false);
                    }
                  }}
                >
                  <Icon className="nav_icon h-5 w-5 flex-shrink-0" />
                  {/* Always show on mobile, conditional on desktop */}
                  <span
                    className={cn(
                      "nav_name whitespace-nowrap",
                      isCollapsed && "lg:hidden",
                    )}
                  >
                    {item.title}
                  </span>
                </Link>
              );
            })}
          </div>

          {/* Version Info - Always show on mobile, conditional on desktop */}
          <div
            className={cn(
              "px-4 py-4 border-t border-white/10",
              isCollapsed && "lg:hidden",
            )}
          >
            <div className="text-center text-white/60 text-xs">
              <p>© ERTE 2024</p>
              <p>v1.0.0</p>
            </div>
          </div>
        </div>
      </nav>

      {/* Toggle Button in Header Area - visible only on desktop */}
      <button
        onClick={handleToggle}
        className="header_toggle fixed top-4 z-50 p-2 rounded-lg text-gray-600 hover:bg-gray-100 bg-white shadow-sm transition-colors hidden lg:flex"
        style={{ left: isCollapsed ? "76px" : "252px" }}
        aria-label="Toggle sidebar"
      >
        <Menu className="h-5 w-5" />
      </button>
    </>
  );
}
