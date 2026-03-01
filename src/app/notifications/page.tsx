"use client";

import { DashboardLayout } from "@/components/layout";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Button,
  EmptyState,
  Badge,
} from "@/components/ui";
import {
  useNotifications,
  useMarkNotificationAsRead,
  useMarkAllNotificationsAsRead,
} from "@/hooks/useNotifications";
import {
  Bell,
  Check,
  CheckCheck,
  ExternalLink,
  FileText,
  MessageSquare,
  Newspaper,
  Wallet,
  Info,
} from "lucide-react";
import { formatRelativeTime } from "@/lib/utils";
import Link from "next/link";
import { useState } from "react";
import type { Notification } from "@/types";

function getNotificationIcon(type: string, isUnread: boolean) {
  const iconClass = `h-5 w-5 ${isUnread ? "text-primary" : "text-gray-500"}`;
  const containerClass = `flex-shrink-0 h-10 w-10 rounded-full flex items-center justify-center ${
    isUnread ? "bg-primary/20" : "bg-gray-100"
  }`;

  let icon;
  if (
    type.toLowerCase().includes("bill") ||
    type.toLowerCase().includes("tagihan")
  ) {
    icon = <FileText className={iconClass} />;
  } else if (
    type.toLowerCase().includes("ticket") ||
    type.toLowerCase().includes("pengaduan")
  ) {
    icon = <MessageSquare className={iconClass} />;
  } else if (
    type.toLowerCase().includes("news") ||
    type.toLowerCase().includes("berita")
  ) {
    icon = <Newspaper className={iconClass} />;
  } else if (
    type.toLowerCase().includes("withdrawal") ||
    type.toLowerCase().includes("tarik")
  ) {
    icon = <Wallet className={iconClass} />;
  } else if (
    type.toLowerCase().includes("cashbalance") ||
    type.toLowerCase().includes("saldo")
  ) {
    icon = <Wallet className={iconClass} />;
  } else if (
    type.toLowerCase().includes("info") ||
    type.toLowerCase().includes("announcement")
  ) {
    icon = <Info className={iconClass} />;
  } else {
    icon = <Bell className={iconClass} />;
  }

  return <div className={containerClass}>{icon}</div>;
}

function getNotificationLink(notification: Notification): string | null {
  if (notification.link) return notification.link;

  const type = notification.type?.toLowerCase() || "";
  if (type.includes("bill") || type.includes("tagihan")) return "/bills";
  if (type.includes("ticket") || type.includes("pengaduan")) return "/tickets";
  if (type.includes("news") || type.includes("berita")) return "/news";
  if (type.includes("withdrawal") || type.includes("tarik"))
    return "/withdrawals";
  if (type.includes("cashbalance") || type.includes("saldo"))
    return "/cashbalance";
  return null;
}

export default function NotificationsPage() {
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState<"all" | "unread">("all");

  const { data, isLoading } = useNotifications(page, filter === "unread");
  const markAsReadMutation = useMarkNotificationAsRead();
  const markAllAsReadMutation = useMarkAllNotificationsAsRead();

  const notifications = data?.data || [];
  const unreadCount = notifications.filter((n) => !n.read_at).length;
  const hasUnread = notifications.some((n) => !n.read_at);

  const handleMarkAsRead = (id: number) => {
    markAsReadMutation.mutate(id);
  };

  const handleMarkAllAsRead = () => {
    markAllAsReadMutation.mutate();
  };

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Notifikasi</h1>
            <p className="text-gray-500">
              {unreadCount > 0
                ? `${unreadCount} notifikasi belum dibaca`
                : "Semua notifikasi telah dibaca"}
            </p>
          </div>
          {hasUnread && (
            <Button
              variant="outline"
              size="sm"
              leftIcon={<CheckCheck className="h-4 w-4" />}
              onClick={handleMarkAllAsRead}
              isLoading={markAllAsReadMutation.isPending}
            >
              Tandai Semua Dibaca
            </Button>
          )}
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2">
          <button
            onClick={() => {
              setFilter("all");
              setPage(1);
            }}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filter === "all"
                ? "bg-primary text-white"
                : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
            }`}
          >
            Semua
          </button>
          <button
            onClick={() => {
              setFilter("unread");
              setPage(1);
            }}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
              filter === "unread"
                ? "bg-primary text-white"
                : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
            }`}
          >
            Belum Dibaca
            {unreadCount > 0 && filter !== "unread" && (
              <span className="bg-red-500 text-white text-xs rounded-full px-1.5 py-0.5 leading-none">
                {unreadCount}
              </span>
            )}
          </button>
        </div>

        {/* Notifications List */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5 text-primary" />
              {filter === "unread" ? "Belum Dibaca" : "Semua Notifikasi"}
            </CardTitle>
          </CardHeader>
          <CardContent className="divide-y p-0">
            {isLoading ? (
              <div className="space-y-4 p-6">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="animate-pulse flex gap-4">
                    <div className="h-10 w-10 bg-gray-200 rounded-full flex-shrink-0" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-gray-200 rounded w-3/4" />
                      <div className="h-3 bg-gray-200 rounded w-1/2" />
                      <div className="h-3 bg-gray-200 rounded w-1/4" />
                    </div>
                  </div>
                ))}
              </div>
            ) : notifications.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  icon={<Bell className="h-12 w-12" />}
                  title={
                    filter === "unread"
                      ? "Tidak ada notifikasi baru"
                      : "Tidak ada notifikasi"
                  }
                  description={
                    filter === "unread"
                      ? "Semua notifikasi telah dibaca"
                      : "Anda akan menerima notifikasi tentang aktivitas penting di sini"
                  }
                />
              </div>
            ) : (
              notifications.map((notification) => {
                const isUnread = !notification.read_at;
                const link = getNotificationLink(notification);

                return (
                  <div
                    key={notification.id}
                    className={`flex items-start gap-4 px-6 py-4 transition-colors ${
                      isUnread
                        ? "bg-primary/5 hover:bg-primary/10"
                        : "hover:bg-gray-50"
                    }`}
                  >
                    {/* Icon */}
                    {getNotificationIcon(notification.type, isUnread)}

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <p
                        className={`text-sm ${
                          isUnread
                            ? "font-semibold text-gray-900"
                            : "font-medium text-gray-700"
                        }`}
                      >
                        {notification.title || "Notifikasi baru"}
                      </p>
                      {notification.message && (
                        <p className="text-sm text-gray-500 mt-0.5 line-clamp-2">
                          {notification.message}
                        </p>
                      )}
                      <div className="flex items-center gap-3 mt-1.5">
                        <span className="text-xs text-gray-400">
                          {formatRelativeTime(notification.created_at)}
                        </span>
                        {isUnread && (
                          <Badge
                            variant="primary"
                            className="text-xs px-1.5 py-0.5"
                          >
                            Baru
                          </Badge>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1 flex-shrink-0">
                      {link && (
                        <Link href={link}>
                          <Button variant="ghost" size="sm" title="Buka">
                            <ExternalLink className="h-4 w-4" />
                          </Button>
                        </Link>
                      )}
                      {isUnread && (
                        <Button
                          variant="ghost"
                          size="sm"
                          title="Tandai sudah dibaca"
                          onClick={() => handleMarkAsRead(notification.id)}
                          isLoading={markAsReadMutation.isPending}
                        >
                          <Check className="h-4 w-4 text-primary" />
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>

        {/* Mark All Read — bottom shortcut for long lists */}
        {hasUnread && notifications.length > 3 && (
          <div className="flex justify-center">
            <Button
              variant="outline"
              size="sm"
              leftIcon={<CheckCheck className="h-4 w-4" />}
              onClick={handleMarkAllAsRead}
              isLoading={markAllAsReadMutation.isPending}
            >
              Tandai Semua Telah Dibaca
            </Button>
          </div>
        )}

        {/* Pagination */}
        {data?.meta && data.meta.last_page > 1 && (
          <div className="flex items-center justify-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
            >
              Sebelumnya
            </Button>
            <span className="text-sm text-gray-500">
              Halaman {page} dari {data.meta.last_page}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={page === data.meta.last_page}
              onClick={() => setPage(page + 1)}
            >
              Selanjutnya
            </Button>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
