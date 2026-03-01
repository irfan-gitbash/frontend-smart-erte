"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { billsApi, billTypesApi } from "@/lib/api";
import type { Bill, BillType, PaginatedResponse } from "@/types";
import toast from "react-hot-toast";

interface UseBillsParams {
  page?: number;
  per_page?: number;
  search?: string;
  status?: string;
  periode?: string;
  bill_type_id?: number;
}

export function useBills(params?: UseBillsParams) {
  return useQuery({
    queryKey: ["bills", params],
    queryFn: async () => {
      const response = await billsApi.getAll(params);
      return response.data as PaginatedResponse<Bill>;
    },
  });
}

export function useBill(id: number) {
  return useQuery({
    queryKey: ["bills", id],
    queryFn: async () => {
      const response = await billsApi.getById(id);
      return response.data.data as Bill;
    },
    enabled: !!id,
  });
}

export function useBillStatistics(params?: { periode?: string }) {
  return useQuery({
    queryKey: ["bills", "statistics", params],
    queryFn: async () => {
      const response = await billsApi.getStatistics(params);
      return response.data.data;
    },
  });
}

export function useOverdueBills(params?: { page?: number; per_page?: number }) {
  return useQuery({
    queryKey: ["bills", "overdue", params],
    queryFn: async () => {
      const response = await billsApi.getOverdue(params);
      return response.data as PaginatedResponse<Bill>;
    },
  });
}

export function useBillTypes() {
  return useQuery({
    queryKey: ["bill-types"],
    queryFn: async () => {
      const response = await billTypesApi.getAll();
      return response.data.data as BillType[];
    },
  });
}

export function useCreateBill() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: billsApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bills"] });
      toast.success("Tagihan berhasil dibuat");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Gagal membuat tagihan");
    },
  });
}

export function usePayBill() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: FormData }) =>
      billsApi.pay(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bills"] });
      queryClient.invalidateQueries({ queryKey: ["cash-balance"] });
      toast.success("Pembayaran berhasil dicatat");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Gagal mencatat pembayaran");
    },
  });
}

export function useDeleteBill() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: billsApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bills"] });
      queryClient.invalidateQueries({ queryKey: ["cash-balance"] });
      toast.success("Tagihan berhasil dihapus");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Gagal menghapus tagihan");
    },
  });
}

export function useCreateBillType() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: billTypesApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bill-types"] });
      toast.success("Jenis iuran berhasil ditambahkan");
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || "Gagal menambahkan jenis iuran",
      );
    },
  });
}

export function useUpdateBillType() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) =>
      billTypesApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bill-types"] });
      toast.success("Jenis iuran berhasil diperbarui");
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || "Gagal memperbarui jenis iuran",
      );
    },
  });
}

export function useDeleteBillType() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: billTypesApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bill-types"] });
      toast.success("Jenis iuran berhasil dihapus");
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || "Gagal menghapus jenis iuran",
      );
    },
  });
}
