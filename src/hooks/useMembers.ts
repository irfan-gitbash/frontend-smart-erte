"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { membersApi } from "@/lib/api";
import type { Member, PaginatedResponse } from "@/types";
import toast from "react-hot-toast";

interface UseMembersParams {
  page?: number;
  per_page?: number;
  search?: string;
  status?: string;
  house_status?: string;
}

// API Response wrapper with success and message
interface ApiPaginatedResponse<T> extends PaginatedResponse<T> {
  success?: boolean;
  message?: string;
}

export function useMembers(params?: UseMembersParams) {
  return useQuery({
    queryKey: ["members", params],
    queryFn: async () => {
      const response = await membersApi.getAll(params);
      console.log("useMembers API response:", response.data);
      // Handle both wrapped and unwrapped response formats
      const responseData = response.data as ApiPaginatedResponse<Member>;
      return responseData;
    },
    staleTime: 0, // Always refetch when query is triggered
    refetchOnMount: true,
    refetchOnWindowFocus: true,
  });
}

export function useMember(id: number) {
  return useQuery({
    queryKey: ["members", id],
    queryFn: async () => {
      const response = await membersApi.getById(id);
      return response.data.data as Member;
    },
    enabled: !!id,
  });
}

export function useMemberStatistics() {
  return useQuery({
    queryKey: ["members", "statistics"],
    queryFn: async () => {
      const response = await membersApi.getStatistics();
      return response.data.data;
    },
  });
}

export function useCreateMember() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: FormData) => {
      console.log(
        "Creating member with data:",
        Object.fromEntries(data.entries()),
      );
      const response = await membersApi.create(data);
      console.log("Create member response:", response.data);
      return response;
    },
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ["members"] });
      console.log("Member created successfully:", response.data);
      toast.success("Warga berhasil ditambahkan");
    },
    onError: (error: any) => {
      console.error("Create member error:", error);
      console.error("Error response:", error.response?.data);

      // Log all validation errors for debugging
      const errors = error.response?.data?.errors;
      if (errors) {
        console.error("Validation errors:", errors);
        Object.entries(errors).forEach(([field, messages]) => {
          console.error(`Field "${field}":`, messages);
        });
      }

      // Get the first error message
      let errorMessage = "Gagal menambahkan warga";
      if (errors) {
        const firstErrorField = Object.keys(errors)[0];
        if (firstErrorField) {
          const fieldErrors = errors[firstErrorField];
          if (Array.isArray(fieldErrors)) {
            errorMessage = fieldErrors[0];
          } else if (typeof fieldErrors === "string") {
            errorMessage = fieldErrors;
          }
        }
      } else if (error.response?.data?.message) {
        errorMessage = error.response?.data?.message;
      }

      toast.error(errorMessage);
    },
  });
}

export function useUpdateMember() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: FormData }) => {
      console.log("Updating member:", id, Object.fromEntries(data.entries()));
      const response = await membersApi.update(id, data);
      console.log("Update member response:", response.data);
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["members"] });
      toast.success("Data warga berhasil diperbarui");
    },
    onError: (error: any) => {
      console.error("Update member error:", error);
      console.error("Error response:", error.response?.data);
      toast.error(
        error.response?.data?.message || "Gagal memperbarui data warga",
      );
    },
  });
}

export function useDeleteMember() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      console.log("Deleting member:", id);
      const response = await membersApi.delete(id);
      console.log("Delete member response:", response.data);
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["members"] });
      toast.success("Warga berhasil dihapus");
    },
    onError: (error: any) => {
      console.error("Delete member error:", error);
      toast.error(error.response?.data?.message || "Gagal menghapus warga");
    },
  });
}
