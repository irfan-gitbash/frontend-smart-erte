"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { newsApi } from "@/lib/api";
import type { News, PaginatedResponse } from "@/types";
import toast from "react-hot-toast";

interface UseNewsParams {
  page?: number;
  per_page?: number;
  search?: string;
  type?: string;
  status?: string;
}

export function useNews(params?: UseNewsParams) {
  return useQuery({
    queryKey: ["news", params],
    queryFn: async () => {
      const response = await newsApi.getAll(params);
      return response.data as PaginatedResponse<News>;
    },
  });
}

export function useNewsDetail(slug: string) {
  return useQuery({
    queryKey: ["news", slug],
    queryFn: async () => {
      const response = await newsApi.getBySlug(slug);
      return response.data.data as News;
    },
    enabled: !!slug,
  });
}

export function useCreateNews() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: newsApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["news"] });
      toast.success("Berita berhasil ditambahkan");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Gagal menambahkan berita");
    },
  });
}

export function useUpdateNews() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: FormData }) =>
      newsApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["news"] });
      toast.success("Berita berhasil diperbarui");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Gagal memperbarui berita");
    },
  });
}

export function useDeleteNews() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: newsApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["news"] });
      toast.success("Berita berhasil dihapus");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Gagal menghapus berita");
    },
  });
}

export function usePublishNews() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: newsApi.publish,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["news"] });
      toast.success("Berita berhasil dipublikasikan");
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || "Gagal mempublikasikan berita",
      );
    },
  });
}

export function useArchiveNews() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: newsApi.archive,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["news"] });
      toast.success("Berita berhasil diarsipkan");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Gagal mengarsipkan berita");
    },
  });
}
