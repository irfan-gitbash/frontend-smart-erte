"use client";

import { useState } from "react";
import { DashboardLayout } from "@/components/layout";
import { Card, CardContent, Button, ConfirmDialog } from "@/components/ui";
import { useTickets, useTicketStatistics } from "@/hooks/useTickets";
import { MoreHorizontal, Info } from "lucide-react";
import { formatDate } from "@/lib/utils";
import type { Ticket } from "@/types";
import Link from "next/link";

export default function TicketsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [entriesPerPage, setEntriesPerPage] = useState(10);
  const [openDropdown, setOpenDropdown] = useState<number | null>(null);

  const { data, isLoading } = useTickets({
    page,
    per_page: entriesPerPage,
    search,
  });

  const { data: stats } = useTicketStatistics();

  // Sample data for demonstration
  const sampleTickets = [
    {
      id: 1,
      subject: "Banyak parkir liar di jalanan cluster",
      member: { name: "Joni Malik" },
      created_at: "2025-05-12T19:00:00",
      status: "open",
    },
    {
      id: 2,
      subject: "Lampu jalan depan rumah mati",
      member: { name: "Asep Sunandar" },
      created_at: "2025-05-11T14:30:00",
      status: "closed",
    },
    {
      id: 3,
      subject: "Saluran air tersumbat di gang 3",
      member: { name: "Siti Aminah" },
      created_at: "2025-05-10T08:00:00",
      status: "open",
    },
    {
      id: 4,
      subject: "Pohon tumbang menghalangi jalan",
      member: { name: "Budi Santoso" },
      created_at: "2025-05-09T16:45:00",
      status: "closed",
    },
    {
      id: 5,
      subject: "Keributan warga malam hari",
      member: { name: "Dewi Kartika" },
      created_at: "2025-05-08T22:00:00",
      status: "closed",
    },
    {
      id: 6,
      subject: "Sampah menumpuk di TPS",
      member: { name: "Hendra Wijaya" },
      created_at: "2025-05-07T07:30:00",
      status: "closed",
    },
    {
      id: 7,
      subject: "Pagar pembatas rusak",
      member: { name: "Lisa Permata" },
      created_at: "2025-05-06T11:00:00",
      status: "closed",
    },
    {
      id: 8,
      subject: "Anjing liar berkeliaran di komplek",
      member: { name: "Rizky Pratama" },
      created_at: "2025-05-05T15:20:00",
      status: "closed",
    },
    {
      id: 9,
      subject: "Kebocoran pipa air di jalan utama",
      member: { name: "Novi Anggraini" },
      created_at: "2025-05-04T09:15:00",
      status: "closed",
    },
    {
      id: 10,
      subject: "Kendaraan parkir sembarangan",
      member: { name: "Agus Setiawan" },
      created_at: "2025-05-03T18:30:00",
      status: "closed",
    },
  ];

  // Filter sample data based on search
  const filteredTickets = (data?.data || sampleTickets).filter(
    (ticket: any) => {
      const matchSearch = search
        ? ticket.subject.toLowerCase().includes(search.toLowerCase()) ||
          ticket.member?.name?.toLowerCase().includes(search.toLowerCase())
        : true;
      return matchSearch;
    },
  );

  const ticketsData = filteredTickets;
  const totalPages = Math.ceil(ticketsData.length / entriesPerPage);
  const paginatedData = ticketsData.slice(
    (page - 1) * entriesPerPage,
    page * entriesPerPage,
  );

  // Calculate stats from sample data
  const totalReports = ticketsData.length;
  const openReports = ticketsData.filter(
    (t: any) => t.status === "open",
  ).length;
  const closedReports = ticketsData.filter(
    (t: any) => t.status === "closed",
  ).length;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row justify-between gap-3 mb-4">
          <h3 className="text-2xl font-bold text-gray-900 m-0">Lapor RT!</h3>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
          {/* Total Laporan */}
          <Card className="shadow border-0 h-full">
            <CardContent className="p-4">
              <h6 className="text-gray-600 mb-1">Total Laporan</h6>
              <h4 className="text-2xl font-bold text-primary">
                {stats?.total || totalReports}
              </h4>
            </CardContent>
          </Card>
          {/* Open */}
          <Card className="shadow border-0 h-full">
            <CardContent className="p-4">
              <h6 className="text-gray-600 mb-1">Open</h6>
              <h4 className="text-2xl font-bold text-primary">
                {stats?.open || openReports}
              </h4>
            </CardContent>
          </Card>
          {/* Closed */}
          <Card className="shadow border-0 h-full">
            <CardContent className="p-4">
              <h6 className="text-gray-600 mb-1">Closed</h6>
              <h4 className="text-2xl font-bold text-yellow-500">
                {stats?.closed || closedReports}
              </h4>
            </CardContent>
          </Card>
        </div>

        {/* Table Card */}
        <Card className="shadow border-0">
          <CardContent className="p-4">
            {/* Top Controls: Entries per page & Search */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4">
              {/* Entries per page */}
              <div className="flex items-center gap-2">
                <select
                  value={entriesPerPage}
                  onChange={(e) => {
                    setEntriesPerPage(Number(e.target.value));
                    setPage(1);
                  }}
                  className="px-3 py-1.5 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-primary bg-white text-sm"
                >
                  <option value={10}>10</option>
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                  <option value={100}>100</option>
                </select>
                <span className="text-sm text-gray-600">entries per page</span>
              </div>
              {/* Search */}
              <div className="flex items-center gap-2">
                <label className="text-sm text-gray-600">Search:</label>
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="px-3 py-1.5 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-primary text-sm w-48"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-y">
                  <tr>
                    <th className="text-left px-4 py-3 text-sm font-semibold text-gray-700">
                      Laporan
                    </th>
                    <th className="text-left px-4 py-3 text-sm font-semibold text-gray-700">
                      Pelapor
                    </th>
                    <th className="text-left px-4 py-3 text-sm font-semibold text-gray-700">
                      Tanggal Laporan
                    </th>
                    <th className="text-left px-4 py-3 text-sm font-semibold text-gray-700">
                      Status
                    </th>
                    <th className="text-left px-4 py-3 text-sm font-semibold text-gray-700">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {isLoading ? (
                    // Loading skeleton
                    [...Array(5)].map((_, i) => (
                      <tr key={i} className="animate-pulse">
                        <td className="px-4 py-3">
                          <div className="h-4 bg-gray-200 rounded w-48" />
                        </td>
                        <td className="px-4 py-3">
                          <div className="h-4 bg-gray-200 rounded w-24" />
                        </td>
                        <td className="px-4 py-3">
                          <div className="h-4 bg-gray-200 rounded w-32" />
                        </td>
                        <td className="px-4 py-3">
                          <div className="h-6 bg-gray-200 rounded-full w-20" />
                        </td>
                        <td className="px-4 py-3">
                          <div className="h-8 bg-gray-200 rounded w-8" />
                        </td>
                      </tr>
                    ))
                  ) : paginatedData.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-4 py-12 text-center text-gray-500"
                      >
                        Tidak ada laporan
                      </td>
                    </tr>
                  ) : (
                    paginatedData.map((ticket: any) => (
                      <tr key={ticket.id} className="hover:bg-gray-50">
                        {/* Laporan */}
                        <td className="px-4 py-3">
                          <span className="text-gray-900">
                            {ticket.subject}
                          </span>
                        </td>
                        {/* Pelapor */}
                        <td className="px-4 py-3">
                          <span className="text-gray-600">
                            {ticket.member?.name || ticket.user?.name || "-"}
                          </span>
                        </td>
                        {/* Tanggal Laporan */}
                        <td className="px-4 py-3">
                          <span className="text-gray-600 whitespace-nowrap">
                            {formatDate(ticket.created_at)}
                          </span>
                        </td>
                        {/* Status */}
                        <td className="px-4 py-3">
                          {ticket.status === "open" ? (
                            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-primary text-white">
                              Open
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-gray-400 text-white">
                              Closed
                            </span>
                          )}
                        </td>
                        {/* Aksi - Dropdown */}
                        <td className="px-4 py-3">
                          <div className="relative">
                            <button
                              onClick={() =>
                                setOpenDropdown(
                                  openDropdown === ticket.id ? null : ticket.id,
                                )
                              }
                              className="p-2 hover:bg-gray-100 rounded-lg transition-colors flex items-center"
                            >
                              <MoreHorizontal className="h-5 w-5 text-gray-500" />
                            </button>
                            {openDropdown === ticket.id && (
                              <>
                                {/* Backdrop to close dropdown */}
                                <div
                                  className="fixed inset-0 z-10"
                                  onClick={() => setOpenDropdown(null)}
                                />
                                {/* Dropdown menu */}
                                <div className="absolute right-0 top-full mt-1 w-40 bg-white rounded-lg shadow-lg border z-20 py-1">
                                  <Link
                                    href={`/tickets/${ticket.id}`}
                                    className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                                    onClick={() => setOpenDropdown(null)}
                                  >
                                    <Info className="h-4 w-4" />
                                    Detail
                                  </Link>
                                </div>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Bottom Controls: Showing entries & Pagination */}
            <div className="flex flex-col sm:flex-row justify-between items-center gap-3 mt-4 pt-4 border-t">
              {/* Showing entries info */}
              <div className="text-sm text-primary">
                Showing{" "}
                {ticketsData.length === 0 ? 0 : (page - 1) * entriesPerPage + 1}{" "}
                to {Math.min(page * entriesPerPage, ticketsData.length)} of{" "}
                {ticketsData.length} entries
              </div>
              {/* Pagination */}
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setPage(1)}
                  disabled={page === 1}
                  className="px-2 py-1 text-sm border rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  «
                </button>
                <button
                  onClick={() => setPage(page - 1)}
                  disabled={page === 1}
                  className="px-2 py-1 text-sm border rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  ‹
                </button>
                {/* Page numbers */}
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (pageNum) => (
                    <button
                      key={pageNum}
                      onClick={() => setPage(pageNum)}
                      className={`px-3 py-1 text-sm border rounded ${
                        page === pageNum
                          ? "bg-white border-gray-400 font-medium"
                          : "hover:bg-gray-100"
                      }`}
                    >
                      {pageNum}
                    </button>
                  ),
                )}
                <button
                  onClick={() => setPage(page + 1)}
                  disabled={page >= totalPages}
                  className="px-2 py-1 text-sm border rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  ›
                </button>
                <button
                  onClick={() => setPage(totalPages)}
                  disabled={page >= totalPages}
                  className="px-2 py-1 text-sm border rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  »
                </button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
