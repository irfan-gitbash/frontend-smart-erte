"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { cashBalanceApi } from "@/lib/api";
import type { CashBalance, PaginatedResponse } from "@/types";
import toast from "react-hot-toast";

interface UseCashBalanceParams {
  page?: number;
  per_page?: number;
  search?: string;
  type?: "income" | "expense";
  category?: string;
  start_date?: string;
  end_date?: string;
}

export function useCashBalance(params?: UseCashBalanceParams) {
  return useQuery({
    queryKey: ["cash-balance", params],
    queryFn: async () => {
      const response = await cashBalanceApi.getAll(params);
      return response.data as PaginatedResponse<CashBalance>;
    },
  });
}

export function useCashBalanceDetail(id: number) {
  return useQuery({
    queryKey: ["cash-balance", id],
    queryFn: async () => {
      const response = await cashBalanceApi.getById(id);
      return response.data.data as CashBalance;
    },
    enabled: !!id,
  });
}

export function useCashBalanceSummary(params?: {
  start_date?: string;
  end_date?: string;
}) {
  return useQuery({
    queryKey: ["cash-balance", "summary", params],
    queryFn: async () => {
      const response = await cashBalanceApi.getSummary(params);
      return response.data.data;
    },
    refetchInterval: 30000, // Auto-sync setiap 30 detik
    refetchOnWindowFocus: true, // Sync saat kembali ke tab
    refetchIntervalInBackground: false, // Hentikan polling saat tab tidak aktif
    staleTime: 15000, // Data dianggap fresh selama 15 detik
  });
}

export function useCashBalanceCategories() {
  return useQuery({
    queryKey: ["cash-balance", "categories"],
    queryFn: async () => {
      const response = await cashBalanceApi.getCategories();
      return response.data.data as string[];
    },
  });
}

export function useCreateCashBalance() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: cashBalanceApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cash-balance"] });
      toast.success("Transaksi berhasil dicatat");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Gagal mencatat transaksi");
    },
  });
}

export function useUpdateCashBalance() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: FormData }) =>
      cashBalanceApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cash-balance"] });
      toast.success("Transaksi berhasil diperbarui");
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || "Gagal memperbarui transaksi",
      );
    },
  });
}

export function useDeleteCashBalance() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: cashBalanceApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cash-balance"] });
      toast.success("Transaksi berhasil dihapus");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Gagal menghapus transaksi");
    },
  });
}
