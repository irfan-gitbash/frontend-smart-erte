"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { importantNumbersApi } from "@/lib/api";
import type { ImportantNumber } from "@/types";
import toast from "react-hot-toast";

interface NumberFilters {
  search?: string;
  status?: string;
}

export function useImportantNumbers(filters: NumberFilters = {}) {
  return useQuery({
    queryKey: ["importantNumbers", filters],
    queryFn: async () => {
      const response = await importantNumbersApi.getAll(filters);
      return response.data.data as ImportantNumber[];
    },
  });
}

export function useImportantNumber(id: number) {
  return useQuery({
    queryKey: ["importantNumber", id],
    queryFn: async () => {
      const response = await importantNumbersApi.getById(id);
      return response.data.data as ImportantNumber;
    },
    enabled: id > 0,
  });
}

export function useCreateImportantNumber() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: Partial<ImportantNumber>) => {
      const response = await importantNumbersApi.create(data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["importantNumbers"] });
      toast.success("Nomor penting berhasil ditambahkan");
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || "Gagal menambahkan nomor penting",
      );
    },
  });
}

export function useUpdateImportantNumber() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: number;
      data: Partial<ImportantNumber>;
    }) => {
      const response = await importantNumbersApi.update(id, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["importantNumbers"] });
      toast.success("Nomor penting berhasil diperbarui");
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || "Gagal memperbarui nomor penting",
      );
    },
  });
}

export function useDeleteImportantNumber() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      const response = await importantNumbersApi.delete(id);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["importantNumbers"] });
      toast.success("Nomor penting berhasil dihapus");
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || "Gagal menghapus nomor penting",
      );
    },
  });
}
