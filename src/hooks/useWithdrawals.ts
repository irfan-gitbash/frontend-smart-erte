"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { withdrawalApi } from "@/lib/api";
import type { Withdrawal, PaginatedResponse } from "@/types";
import toast from "react-hot-toast";

interface WithdrawalFilters {
  page?: number;
  per_page?: number;
  status?: string;
  start_date?: string;
  end_date?: string;
}

export function useWithdrawals(filters: WithdrawalFilters = {}) {
  return useQuery({
    queryKey: ["withdrawals", filters],
    queryFn: async () => {
      const response = await withdrawalApi.getList(filters);
      return response.data as PaginatedResponse<Withdrawal>;
    },
  });
}

export function useWithdrawal(id: number) {
  return useQuery({
    queryKey: ["withdrawal", id],
    queryFn: async () => {
      const response = await withdrawalApi.get(id);
      return response.data.data as Withdrawal;
    },
    enabled: id > 0,
  });
}

export function useCreateWithdrawal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: FormData) => {
      const response = await withdrawalApi.create(data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["withdrawals"] });
      queryClient.invalidateQueries({ queryKey: ["cash-balance"] });
      toast.success("Pengajuan penarikan berhasil dibuat");
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || "Gagal membuat pengajuan penarikan",
      );
    },
  });
}

export function useApproveWithdrawal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, notes }: { id: number; notes?: string }) => {
      const response = await withdrawalApi.approve(id, notes);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["withdrawals"] });
      queryClient.invalidateQueries({ queryKey: ["cash-balance"] });
      toast.success("Pengajuan penarikan berhasil disetujui");
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || "Gagal menyetujui pengajuan",
      );
    },
  });
}

export function useCompleteWithdrawal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      const response = await withdrawalApi.complete(id);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["withdrawals"] });
      queryClient.invalidateQueries({ queryKey: ["cash-balance"] });
      toast.success("Penarikan berhasil diselesaikan");
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || "Gagal menyelesaikan penarikan",
      );
    },
  });
}

export function useRejectWithdrawal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, notes }: { id: number; notes: string }) => {
      const response = await withdrawalApi.reject(id, notes);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["withdrawals"] });
      queryClient.invalidateQueries({ queryKey: ["cash-balance"] });
      toast.success("Pengajuan penarikan ditolak");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Gagal menolak pengajuan");
    },
  });
}

export function useCancelWithdrawal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      const response = await withdrawalApi.delete(id);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["withdrawals"] });
      queryClient.invalidateQueries({ queryKey: ["cash-balance"] });
      toast.success("Pengajuan penarikan dibatalkan");
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || "Gagal membatalkan pengajuan",
      );
    },
  });
}
