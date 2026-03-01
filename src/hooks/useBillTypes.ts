"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { billsApi } from "@/lib/api";
import type { BillType, PaginatedResponse } from "@/types";
import toast from "react-hot-toast";

export function useBillTypes() {
  return useQuery({
    queryKey: ["billTypes"],
    queryFn: async () => {
      const response = await billsApi.getTypes();
      return response.data.data as BillType[];
    },
  });
}

export function useCreateBillType() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: Partial<BillType>) => {
      const response = await billsApi.createType(data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["billTypes"] });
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
    mutationFn: async ({
      id,
      data,
    }: {
      id: number;
      data: Partial<BillType>;
    }) => {
      const response = await billsApi.updateType(id, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["billTypes"] });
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
    mutationFn: async (id: number) => {
      const response = await billsApi.deleteType(id);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["billTypes"] });
      toast.success("Jenis iuran berhasil dihapus");
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || "Gagal menghapus jenis iuran",
      );
    },
  });
}
