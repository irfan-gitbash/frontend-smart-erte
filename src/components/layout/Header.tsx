"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { useCashBalanceSummary } from "@/hooks/useCashBalance";
import { useSidebarStore } from "@/lib/store";
import { cn, getInitials, formatCurrency } from "@/lib/utils";
import { storageUrl } from "@/lib/api";
import {
  Menu,
  Bell,
  Wallet,
  HelpCircle,
  User,
  LogOut,
  RefreshCw,
} from "lucide-react";

// Dummy notifications for demo
const dummyNotifications = [
  {
    id: 1,
    title: "Penambahan saldo kas berhasil",
    time: "15 minutes ago",
    read: false,
  },
  {
    id: 2,
    title: "Pembayaran iuran Joni Malik April 2025 telah diterima",
    time: "2 hours ago",
    read: false,
  },
  {
    id: 3,
    title: "Berita baru telah berhasil ditambahkan",
    time: "4 hours ago",
    read: true,
  },
  {
    id: 4,
    title: "Pembayaran iuran Ahmad Suparjo telah diterima",
    time: "4 hours ago",
    read: true,
  },
  {
    id: 5,
    title: "Laporan warga baru masuk",
    time: "5 hours ago",
    read: true,
  },
];

export default function Header() {
  const { user, logout, isLoggingOut } = useAuth();
  const { isCollapsed, setOpen, toggle } = useSidebarStore();
  const pathname = usePathname();
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState(dummyNotifications);

  // Sinkronisasi Saldo ERTE dari API Saldo Kas
  const {
    data: summaryData,
    isLoading: isBalanceLoading,
    isFetching: isBalanceFetching,
    dataUpdatedAt,
    refetch: refetchBalance,
  } = useCashBalanceSummary();
  const balance = summaryData?.total_balance ?? 0;

  // Format waktu terakhir sinkronisasi
  const lastSyncText = dataUpdatedAt
    ? new Date(dataUpdatedAt).toLocaleTimeString("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;

  // Refetch saldo saat navigasi halaman (route change)
  useEffect(() => {
    refetchBalance();
  }, [pathname, refetchBalance]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleMarkAllRead = () => {
    setNotifications(notifications.map((n) => ({ ...n, read: true })));
  };

  // Handle mobile menu toggle
  const handleMobileMenuToggle = () => {
    toggle();
    setOpen(true);
  };

  return (
    <header
      className={cn(
        "header fixed top-0 right-0 z-50 h-16 bg-white shadow transition-all duration-300",
        // Mobile: full width, Desktop: adjust based on sidebar
        "left-0 lg:left-[68px]",
        !isCollapsed && "lg:left-60",
      )}
      id="header"
    >
      <div className="header_content flex items-center justify-between h-full px-3 sm:px-4">
        {/* Left Side */}
        <div className="header_left flex items-center gap-2 sm:gap-4">
          {/* Mobile Toggle - visible on mobile only */}
          <button
            onClick={handleMobileMenuToggle}
            className="header_toggle block lg:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100 active:bg-gray-200 transition"
            aria-label="Toggle menu"
            type="button"
          >
            <Menu className="h-6 w-6" />
          </button>

          {/* Balance Link */}
          <Link
            href="/withdrawals"
            className="header_balance flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg bg-primary-light hover:bg-primary/10 transition-colors"
          >
            <Wallet className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
            <span className="hidden sm:flex items-center gap-1 text-xs sm:text-sm text-gray-700">
              Saldo ERTE{" "}
              {isBalanceLoading ? (
                <span className="inline-block w-20 h-4 bg-gray-200 rounded animate-pulse" />
              ) : (
                <strong
                  className={cn(
                    "text-primary transition-opacity duration-300",
                    isBalanceFetching && "opacity-60",
                  )}
                >
                  {formatCurrency(balance)}
                </strong>
              )}
            </span>
          </Link>

          {/* Sync Indicator & Manual Refresh */}
          <div className="hidden sm:flex items-center gap-1">
            <button
              onClick={(e) => {
                e.preventDefault();
                refetchBalance();
              }}
              disabled={isBalanceFetching}
              className="p-1.5 rounded-lg text-gray-400 hover:text-primary hover:bg-gray-100 transition disabled:opacity-50"
              title={
                lastSyncText
                  ? `Terakhir sinkron: ${lastSyncText}`
                  : "Sinkronisasi saldo"
              }
              type="button"
            >
              <RefreshCw
                className={cn(
                  "h-3.5 w-3.5",
                  isBalanceFetching && "animate-spin",
                )}
              />
            </button>
            {lastSyncText && (
              <span className="text-[10px] text-gray-400 hidden md:inline">
                {lastSyncText}
              </span>
            )}
          </div>
        </div>

        {/* Right Side */}
        <div className="header_right flex items-center gap-1 sm:gap-2">
          {/* Help Link */}
          <Link
            href="/support"
            className="p-1.5 sm:p-2 rounded-lg text-gray-600 hover:bg-gray-100 transition hidden sm:flex"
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
              {unreadCount > 0 && (
                <span className="absolute -top-1 left-1/2 px-1.5 min-w-[18px] h-[18px] flex items-center justify-center text-[10px] font-bold text-white bg-danger rounded-full">
                  {unreadCount}
                </span>
              )}
            </button>

            {showNotifications && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setShowNotifications(false)}
                />
                <div className="absolute right-0 mt-2 w-[calc(100vw-2rem)] sm:w-80 md:w-96 max-w-[400px] bg-white rounded-xl shadow-xl border border-gray-100 z-50 overflow-hidden">
                  {/* Header */}
                  <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                    <h5 className="font-semibold text-gray-800">Notifikasi</h5>
                    <button
                      onClick={handleMarkAllRead}
                      className="text-sm text-primary hover:underline"
                    >
                      Tandai sudah dibaca
                    </button>
                  </div>

                  {/* Notifications List */}
                  <div className="max-h-80 overflow-y-auto divide-y divide-gray-50">
                    {notifications.length === 0 ? (
                      <div className="p-4 text-center text-gray-500 text-sm">
                        Tidak ada notifikasi
                      </div>
                    ) : (
                      notifications.map((notification) => (
                        <Link
                          key={notification.id}
                          href="#"
                          className={cn(
                            "block px-4 py-3 hover:bg-gray-50 transition",
                            !notification.read && "bg-primary-light/50",
                          )}
                          onClick={() => setShowNotifications(false)}
                        >
                          <div className="text-sm text-gray-800 font-medium line-clamp-2">
                            {notification.title}
                          </div>
                          <div className="text-xs text-gray-500 mt-1">
                            {notification.time}
                          </div>
                        </Link>
                      ))
                    )}
                  </div>

                  {/* Loading indicator (optional) */}
                  <div className="h-1 bg-gradient-to-r from-primary via-lime to-primary animate-pulse" />
                </div>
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
              className="flex items-center gap-2 p-1 rounded-lg hover:bg-gray-100 transition"
            >
              <div className="header_img h-8 w-8 sm:h-9 sm:w-9 rounded-full overflow-hidden border-2 border-gray-200">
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
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-gray-100 z-50 py-2 overflow-hidden">
                  <Link
                    href="/profile"
                    className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition"
                    onClick={() => setShowProfileMenu(false)}
                  >
                    <User className="h-4 w-4" />
                    Profil
                  </Link>
                  <hr className="my-1 border-gray-100" />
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
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
