"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { notificationsApi } from "@/lib/api";
import type { Notification, PaginatedResponse } from "@/types";
import toast from "react-hot-toast";

export function useNotifications(page: number = 1, unreadOnly?: boolean) {
  return useQuery({
    queryKey: ["notifications", page, unreadOnly],
    queryFn: async () => {
      const response = await notificationsApi.getAll({
        page,
        per_page: 20,
        ...(unreadOnly ? { unread_only: 1 } : {}),
      });
      return response.data as PaginatedResponse<Notification>;
    },
  });
}

export function useUnreadNotificationsCount() {
  return useQuery({
    queryKey: ["notifications", "unread-count"],
    queryFn: async () => {
      const response = await notificationsApi.getUnreadCount();
      return (response.data?.data?.count as number) || 0;
    },
    refetchInterval: 30000, // refresh every 30s
  });
}

export function useMarkNotificationAsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      const response = await notificationsApi.markAsRead(id);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
}

export function useMarkAllNotificationsAsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const response = await notificationsApi.markAllAsRead();
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      toast.success("Semua notifikasi telah dibaca");
    },
  });
}
