"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { settingsApi } from "@/lib/api";
import type {
  RTSettings,
  BankAccount,
  Administrator,
  AddressSettings,
  NotificationSettings,
  SettingsBankAccount,
  ActivityLog,
} from "@/types";
import toast from "react-hot-toast";

// RT Settings
export function useRTSettings() {
  return useQuery({
    queryKey: ["settings", "rt"],
    queryFn: async () => {
      const response = await settingsApi.getRTSettings();
      return response.data.data as RTSettings;
    },
  });
}

export function useUpdateRTSettings() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: FormData) => {
      const response = await settingsApi.updateRTSettings(data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["settings", "rt"] });
      toast.success("Pengaturan RT berhasil diperbarui");
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || "Gagal memperbarui pengaturan",
      );
    },
  });
}

// Address Settings
export function useAddress() {
  return useQuery({
    queryKey: ["settings", "address"],
    queryFn: async () => {
      const response = await settingsApi.getAddress();
      return response.data.data as AddressSettings;
    },
  });
}

export function useUpdateAddress() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: Partial<AddressSettings>) => {
      const response = await settingsApi.updateAddress(data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["settings", "address"] });
      toast.success("Alamat berhasil diperbarui");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Gagal memperbarui alamat");
    },
  });
}

// Bank Accounts (Settings)
export function useBankAccounts() {
  return useQuery({
    queryKey: ["settings", "banks"],
    queryFn: async () => {
      const response = await settingsApi.getBankAccounts();
      return response.data.data as SettingsBankAccount[];
    },
  });
}

export function useCreateBankAccount() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: Partial<SettingsBankAccount>) => {
      const response = await settingsApi.createBankAccount(data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["settings", "banks"] });
      toast.success("Rekening bank berhasil ditambahkan");
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || "Gagal menambahkan rekening bank",
      );
    },
  });
}

export function useUpdateBankAccount() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: number;
      data: Partial<SettingsBankAccount>;
    }) => {
      const response = await settingsApi.updateBankAccount(id, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["settings", "banks"] });
      toast.success("Rekening bank berhasil diperbarui");
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || "Gagal memperbarui rekening bank",
      );
    },
  });
}

export function useDeleteBankAccount() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      const response = await settingsApi.deleteBankAccount(id);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["settings", "banks"] });
      toast.success("Rekening bank berhasil dihapus");
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || "Gagal menghapus rekening bank",
      );
    },
  });
}

// Administrators
export function useAdministrators() {
  return useQuery({
    queryKey: ["settings", "admins"],
    queryFn: async () => {
      const response = await settingsApi.getAdministrators();
      return response.data.data as Administrator[];
    },
  });
}

export function useCreateAdministrator() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: any) => {
      const response = await settingsApi.createAdministrator(data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["settings", "admins"] });
      toast.success("Administrator berhasil ditambahkan");
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || "Gagal menambahkan administrator",
      );
    },
  });
}

export function useUpdateAdministrator() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: any }) => {
      const response = await settingsApi.updateAdministrator(id, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["settings", "admins"] });
      toast.success("Administrator berhasil diperbarui");
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || "Gagal memperbarui administrator",
      );
    },
  });
}

export function useDeleteAdministrator() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      const response = await settingsApi.deleteAdministrator(id);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["settings", "admins"] });
      toast.success("Administrator berhasil dihapus");
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || "Gagal menghapus administrator",
      );
    },
  });
}

export function useGenerateAdminQrCode() {
  return useMutation({
    mutationFn: async (id: number) => {
      const response = await settingsApi.generateAdminQrCode(id);
      return response.data;
    },
    onSuccess: () => {
      toast.success("QR Code berhasil dibuat");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Gagal membuat QR Code");
    },
  });
}

// Notification Settings
export function useNotificationSettings() {
  return useQuery({
    queryKey: ["settings", "notifications"],
    queryFn: async () => {
      const response = await settingsApi.getNotificationSettings();
      return response.data.data as NotificationSettings;
    },
  });
}

export function useUpdateNotificationSettings() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: Partial<NotificationSettings>) => {
      const response = await settingsApi.updateNotificationSettings(data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["settings", "notifications"],
      });
      toast.success("Pengaturan notifikasi berhasil disimpan");
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message ||
          "Gagal menyimpan pengaturan notifikasi",
      );
    },
  });
}

// Activity Logs
export function useActivityLogs(page: number = 1) {
  return useQuery({
    queryKey: ["settings", "logs", page],
    queryFn: async () => {
      const response = await settingsApi.getActivityLogs({ page });
      return response.data;
    },
  });
}
