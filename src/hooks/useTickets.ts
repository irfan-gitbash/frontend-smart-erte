"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ticketsApi } from "@/lib/api";
import type { Ticket, PaginatedResponse } from "@/types";
import toast from "react-hot-toast";

interface UseTicketsParams {
  page?: number;
  per_page?: number;
  search?: string;
  status?: string;
  priority?: string;
  category?: string;
}

export function useTickets(params?: UseTicketsParams) {
  return useQuery({
    queryKey: ["tickets", params],
    queryFn: async () => {
      const response = await ticketsApi.getAll(params);
      return response.data as PaginatedResponse<Ticket>;
    },
  });
}

export function useTicketDetail(ticketNumber: string) {
  return useQuery({
    queryKey: ["tickets", ticketNumber],
    queryFn: async () => {
      const response = await ticketsApi.getByNumber(ticketNumber);
      return response.data.data as Ticket;
    },
    enabled: !!ticketNumber,
  });
}

export function useTicketStatistics() {
  return useQuery({
    queryKey: ["tickets", "statistics"],
    queryFn: async () => {
      const response = await ticketsApi.getStatistics();
      return response.data.data;
    },
  });
}

export function useTicketCategories() {
  return useQuery({
    queryKey: ["tickets", "categories"],
    queryFn: async () => {
      const response = await ticketsApi.getCategories();
      return response.data.data as string[];
    },
  });
}

export function useCreateTicket() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ticketsApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
      toast.success("Laporan berhasil dikirim");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Gagal mengirim laporan");
    },
  });
}

export function useReplyTicket() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: FormData }) =>
      ticketsApi.reply(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
      toast.success("Balasan berhasil dikirim");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Gagal mengirim balasan");
    },
  });
}

export function useAssignTicket() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, assignedTo }: { id: number; assignedTo: number }) =>
      ticketsApi.assign(id, { assigned_to: assignedTo }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
      toast.success("Tiket berhasil ditugaskan");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Gagal menugaskan tiket");
    },
  });
}

export function useResolveTicket() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      resolutionNotes,
    }: {
      id: number;
      resolutionNotes: string;
    }) => ticketsApi.resolve(id, { resolution_notes: resolutionNotes }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
      toast.success("Tiket berhasil diselesaikan");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Gagal menyelesaikan tiket");
    },
  });
}

export function useCloseTicket() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ticketsApi.close,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
      toast.success("Tiket berhasil ditutup");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Gagal menutup tiket");
    },
  });
}
