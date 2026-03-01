"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useAuthStore, useSidebarStore } from "@/lib/store";
import { useAuth } from "@/hooks/useAuth";
import { useCashBalanceSummary } from "@/hooks/useCashBalance";
import { cn, getInitials, formatCurrency } from "@/lib/utils";
import { storageUrl } from "@/lib/api";
import {
  Menu,
  LayoutDashboard,
  Users,
  Receipt,
  Wallet,
  Landmark,
  Newspaper,
  Phone,
  MessageSquare,
  Settings,
  Bell,
  HelpCircle,
  LogOut,
  User,
} from "lucide-react";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

// Menu items untuk sidebar
const menuItems = [
  { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { title: "Warga", href: "/members", icon: Users },
  { title: "Iuran Rutin", href: "/bills", icon: Receipt },
  { title: "Saldo Kas", href: "/cash-balance", icon: Wallet },
  { title: "Tarik Dana", href: "/withdrawals", icon: Landmark },
  { title: "Berita & Kegiatan", href: "/news", icon: Newspaper },
  { title: "Nomor Penting", href: "/important-numbers", icon: Phone },
  { title: "Lapor RT", href: "/tickets", icon: MessageSquare },
  { title: "Pengaturan", href: "/settings", icon: Settings },
];

// Dummy notifications
const dummyNotifications = [
  { id: 1, title: "Penambahan saldo kas berhasil", time: "15 menit yang lalu" },
  {
    id: 2,
    title: "Pembayaran iuran Joni Malik April 2025 telah diterima",
    time: "2 jam yang lalu",
  },
  {
    id: 3,
    title: "Berita baru telah berhasil ditambahkan",
    time: "4 jam yang lalu",
  },
  {
    id: 4,
    title: "Pembayaran iuran Ahmad Suparjo telah diterima",
    time: "4 jam yang lalu",
  },
  { id: 5, title: "Laporan warga baru masuk", time: "5 jam yang lalu" },
  {
    id: 6,
    title: "Pembayaran iuran Budi Santoso telah diterima",
    time: "6 jam yang lalu",
  },
  {
    id: 7,
    title: "Pembayaran iuran Dewi Lestari telah diterima",
    time: "7 jam yang lalu",
  },
];

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated } = useAuthStore();
  const { user, logout, isLoggingOut } = useAuth();
  const { isOpen, setOpen } = useSidebarStore();

  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const currentYear = new Date().getFullYear();

  // Sinkronisasi Saldo ERTE dari Cash Balance
  const { data: cashSummary, isLoading: isCashLoading } =
    useCashBalanceSummary();
  const balance = cashSummary?.total_balance ?? 0;

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/login");
    }
  }, [isAuthenticated, router]);

  // Handle sidebar toggle
  const handleToggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div
      className={cn("min-h-screen bg-gray-50", isSidebarOpen && "lg:body-pd")}
    >
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* ===== HEADER ===== */}
      <header
        className={cn(
          "fixed top-0 right-0 z-50 h-16 bg-white shadow-sm transition-all duration-300 flex items-center justify-between px-3 sm:px-4",
          // Mobile: full width, Desktop: adjust based on sidebar
          "left-0",
          isSidebarOpen ? "lg:left-60" : "lg:left-[68px]",
        )}
        id="header"
      >
        {/* Header Left */}
        <div className="flex items-center gap-2 sm:gap-4">
          {/* Mobile Toggle Button - Always visible on mobile */}
          <button
            onClick={() => setOpen(!isOpen)}
            className="block lg:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100 active:bg-gray-200 transition"
            aria-label="Toggle menu"
            type="button"
          >
            <Menu className="h-6 w-6" />
          </button>

          {/* Desktop Toggle Button */}
          <button
            onClick={handleToggleSidebar}
            className="hidden lg:block p-2 rounded-lg text-gray-600 hover:bg-gray-100 transition"
            aria-label="Toggle sidebar"
            type="button"
          >
            <Menu className="h-5 w-5" />
          </button>

          {/* Balance Link */}
          <Link
            href="/withdrawals"
            className="flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg bg-green-50 hover:bg-green-100 transition"
          >
            <Wallet className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
            <span className="hidden sm:flex items-center gap-1 text-xs sm:text-sm text-gray-700">
              Saldo ERTE{" "}
              {isCashLoading ? (
                <span className="inline-block h-4 w-24 bg-gray-200 animate-pulse rounded"></span>
              ) : (
                <strong className="text-primary">
                  {formatCurrency(balance)}
                </strong>
              )}
            </span>
          </Link>
        </div>

        {/* Header Right */}
        <div className="flex items-center gap-1 sm:gap-2">
          {/* Help Link */}
          <Link
            href="/support"
            className="hidden sm:flex p-2 rounded-lg text-gray-600 hover:bg-gray-100 transition"
          >
            <HelpCircle className="h-4 w-4 sm:h-5 sm:w-5" />
          </Link>

          {/* Notifications Dropdown */}
          <div className="relative">
            <button
              onClick={() => {
                setShowNotifications(!showNotifications);
                setShowProfileMenu(false);
              }}
              className="relative p-1.5 sm:p-2 rounded-lg text-gray-600 hover:bg-gray-100 transition"
            >
              <Bell className="h-4 w-4 sm:h-5 sm:w-5" />
              <span className="absolute top-0 left-1/2 px-1.5 min-w-[18px] h-[18px] flex items-center justify-center text-[10px] font-bold text-white bg-danger rounded-full">
                2
              </span>
            </button>

            {showNotifications && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setShowNotifications(false)}
                />
                <ul className="absolute right-0 mt-2 w-[calc(100vw-2rem)] sm:w-80 max-w-[400px] bg-white rounded-lg shadow-lg border border-gray-100 z-50 overflow-hidden">
                  <li>
                    <div className="p-4 py-2 flex justify-between items-center border-b">
                      <h5 className="font-semibold">Notifikasi</h5>
                      <button className="text-sm text-primary hover:underline">
                        Telah dibaca semua
                      </button>
                    </div>
                  </li>
                  <div className="max-h-80 overflow-y-auto">
                    {dummyNotifications.map((notif) => (
                      <li key={notif.id}>
                        <Link
                          href="#"
                          className="block px-4 py-3 hover:bg-gray-50 transition border-b border-gray-50"
                          onClick={() => setShowNotifications(false)}
                        >
                          <div className="text-sm text-gray-800 font-medium">
                            {notif.title}
                          </div>
                          <div className="text-xs text-gray-500 mt-1">
                            {notif.time}
                          </div>
                        </Link>
                      </li>
                    ))}
                  </div>
                  <li>
                    <div className="h-1 bg-gradient-to-r from-primary via-lime to-primary animate-pulse"></div>
                  </li>
                </ul>
              </>
            )}
          </div>

          {/* Profile Dropdown */}
          <div className="relative">
            <button
              onClick={() => {
                setShowProfileMenu(!showProfileMenu);
                setShowNotifications(false);
              }}
              className="p-1 rounded-lg hover:bg-gray-100 transition"
            >
              <div className="h-9 w-9 rounded-full overflow-hidden border-2 border-gray-200">
                {user?.avatar ? (
                  <Image
                    src={storageUrl(user.avatar) || user.avatar}
                    alt={user.name || "Avatar"}
                    width={36}
                    height={36}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="h-full w-full bg-primary text-white flex items-center justify-center text-sm font-medium">
                    {getInitials(user?.name || "U")}
                  </div>
                )}
              </div>
            </button>

            {showProfileMenu && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setShowProfileMenu(false)}
                />
                <ul className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-100 z-50 py-1">
                  <li>
                    <Link
                      href="/profile"
                      className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition"
                      onClick={() => setShowProfileMenu(false)}
                    >
                      <User className="h-4 w-4" />
                      Profil
                    </Link>
                  </li>
                  <li>
                    <hr className="my-1 border-gray-100" />
                  </li>
                  <li>
                    <button
                      onClick={() => {
                        setShowProfileMenu(false);
                        logout();
                      }}
                      disabled={isLoggingOut}
                      className="flex items-center gap-2 px-4 py-2.5 text-sm text-danger hover:bg-gray-50 transition w-full"
                    >
                      <LogOut className="h-4 w-4" />
                      {isLoggingOut ? "Keluar..." : "Keluar"}
                    </button>
                  </li>
                </ul>
              </>
            )}
          </div>
        </div>
      </header>

      {/* ===== SIDEBAR / L-NAVBAR ===== */}
      <div
        className={cn(
          "l-navbar fixed left-0 top-0 z-40 h-screen bg-primary transition-all duration-300",
          // Desktop: collapsed or expanded
          isSidebarOpen ? "lg:w-60" : "lg:w-[68px]",
          // Mobile: collapsed width (icon only)
          "w-[68px]",
          // Mobile visibility - add 'show' class for CSS compatibility
          isOpen && "show",
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
        )}
        id="nav-bar"
      >
        <nav className="nav h-full flex flex-column">
          <div className="flex-1">
            {/* Logo */}
            <Link
              href="/dashboard"
              className="nav_logo flex items-center justify-center lg:justify-start gap-3 h-16 px-2 lg:px-4 border-b border-white/10"
            >
              <Image
                src="/img/logo-img-white.png"
                alt="ERTE Logo"
                width={30}
                height={30}
                className="flex-shrink-0"
              />
              {/* Hide on mobile, show on desktop when expanded */}
              <Image
                src="/img/logo-text-white.png"
                alt="ERTE"
                width={80}
                height={24}
                className={cn("h-6 w-auto hidden", isSidebarOpen && "lg:block")}
              />
            </Link>

            {/* Navigation List */}
            <div className="nav_list py-4 px-2 lg:px-3 space-y-1">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive =
                  pathname === item.href ||
                  pathname.startsWith(item.href + "/");

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "nav_link flex items-center gap-3 py-3 rounded-lg transition-all duration-200",
                      "text-white/80 hover:text-white hover:bg-white/10",
                      isActive && "bg-white/20 text-white font-medium",
                      // Mobile: always centered, Desktop: based on sidebar state
                      "justify-center px-2 lg:justify-start lg:px-4",
                      !isSidebarOpen && "lg:justify-center lg:px-2",
                    )}
                    title={item.title}
                    onClick={() => {
                      // Close sidebar on mobile after clicking
                      if (window.innerWidth < 1024) {
                        setOpen(false);
                      }
                    }}
                  >
                    <Icon className="nav_icon h-5 w-5 flex-shrink-0" />
                    {/* Hidden on mobile, show on desktop when expanded */}
                    <span
                      className={cn(
                        "nav_name hidden",
                        isSidebarOpen && "lg:block",
                      )}
                    >
                      {item.title}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </nav>
      </div>

      {/* ===== MAIN CONTENT ===== */}
      <main
        className={cn(
          "min-h-screen transition-all duration-300 pt-20 pb-6 px-3 sm:px-4 lg:px-6",
          // Mobile: no margin, Desktop: adjust based on sidebar
          "ml-0",
          isSidebarOpen ? "lg:ml-60" : "lg:ml-[68px]",
        )}
      >
        {children}
      </main>

      {/* ===== FOOTER ===== */}
      <footer
        className={cn(
          "py-4 transition-all duration-300 border-t border-gray-100 bg-white",
          // Mobile: no margin, Desktop: adjust based on sidebar
          "ml-0",
          isSidebarOpen ? "lg:ml-60" : "lg:ml-[68px]",
        )}
      >
        <div className="px-3 sm:px-4">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 text-center">
            <small className="text-gray-500 text-xs sm:text-sm">
              Copyright © PT. Smart Creative Technology {currentYear}. All
              rights reserved.
            </small>
            <div className="flex items-center gap-2">
              <Link
                href="/terms"
                className="text-xs sm:text-sm text-primary hover:underline"
              >
                Syarat & Ketentuan
              </Link>
              <span className="text-gray-300">|</span>
              <Link
                href="/privacy"
                className="text-xs sm:text-sm text-primary hover:underline"
              >
                Kebijakan Privasi
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
