"use client";

import { useState } from "react";
import { storageUrl } from "@/lib/api";
import { DashboardLayout } from "@/components/layout";
import {
  Card,
  CardContent,
  Button,
  Input,
  Badge,
  Pagination,
  ConfirmDialog,
} from "@/components/ui";
import {
  useNews,
  useDeleteNews,
  usePublishNews,
  useArchiveNews,
} from "@/hooks/useNews";
import {
  Search,
  Plus,
  Eye,
  Edit,
  Trash2,
  MoreHorizontal,
  Ban,
  Send,
} from "lucide-react";
import { formatDate, NEWS_TYPE_LABELS } from "@/lib/utils";
import type { News } from "@/types";
import Link from "next/link";
import Image from "next/image";

export default function NewsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const [status, setStatus] = useState("");
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [openDropdown, setOpenDropdown] = useState<number | null>(null);
  const [entriesPerPage, setEntriesPerPage] = useState(10);

  const { data, isLoading } = useNews({
    page,
    per_page: entriesPerPage,
    search: search || undefined,
    type: type || undefined,
    status: status || undefined,
  });

  const deleteMutation = useDeleteNews();
  const publishMutation = usePublishNews();
  const archiveMutation = useArchiveNews();

  const handleDelete = () => {
    if (deleteId) {
      deleteMutation.mutate(deleteId, {
        onSuccess: () => setDeleteId(null),
      });
    }
  };

  const newsData = data?.data || [];
  const meta = data?.meta;
  const totalEntries = meta?.total || newsData.length;
  const lastPage = meta?.last_page || 1;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row justify-between gap-3 mb-4">
          <h3 className="text-2xl font-bold text-gray-900 m-0">
            Berita & Kegiatan
          </h3>
          <div>
            <Link href="/news/add">
              <Button leftIcon={<Plus className="h-4 w-4" />}>
                Buat Berita
              </Button>
            </Link>
          </div>
        </div>

        {/* Filter */}
        <Card className="shadow border-0">
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row gap-3">
              <select
                value={type}
                onChange={(e) => {
                  setType(e.target.value);
                  setPage(1);
                }}
                className="px-3 py-1.5 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-primary bg-white text-sm"
              >
                <option value="">Semua Tipe</option>
                <option value="news">Berita</option>
                <option value="event">Kegiatan</option>
                <option value="announcement">Pengumuman</option>
              </select>
              <select
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value);
                  setPage(1);
                }}
                className="px-3 py-1.5 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-primary bg-white text-sm"
              >
                <option value="">Semua Status</option>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Non Aktif</option>
              </select>
            </div>
          </CardContent>
        </Card>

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
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Cari judul berita..."
                  className="px-3 py-1.5 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-primary text-sm w-48"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-y">
                  <tr>
                    <th className="text-left px-4 py-3 text-sm font-semibold text-gray-700">
                      Gambar
                    </th>
                    <th className="text-left px-4 py-3 text-sm font-semibold text-gray-700">
                      Judul
                    </th>
                    <th className="text-left px-4 py-3 text-sm font-semibold text-gray-700">
                      Tipe
                    </th>
                    <th className="text-left px-4 py-3 text-sm font-semibold text-gray-700">
                      Status
                    </th>
                    <th className="text-left px-4 py-3 text-sm font-semibold text-gray-700">
                      Ringkasan
                    </th>
                    <th className="text-left px-4 py-3 text-sm font-semibold text-gray-700">
                      Tanggal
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
                          <div className="w-[80px] h-[80px] bg-gray-200 rounded" />
                        </td>
                        <td className="px-4 py-3">
                          <div className="h-4 bg-gray-200 rounded w-48" />
                        </td>
                        <td className="px-4 py-3">
                          <div className="h-4 bg-gray-200 rounded w-16" />
                        </td>
                        <td className="px-4 py-3">
                          <div className="h-6 bg-gray-200 rounded-full w-20" />
                        </td>
                        <td className="px-4 py-3">
                          <div className="h-4 bg-gray-200 rounded w-32" />
                        </td>
                        <td className="px-4 py-3">
                          <div className="h-4 bg-gray-200 rounded w-24" />
                        </td>
                        <td className="px-4 py-3">
                          <div className="h-8 bg-gray-200 rounded w-8" />
                        </td>
                      </tr>
                    ))
                  ) : newsData.length === 0 ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-4 py-12 text-center text-gray-500"
                      >
                        Tidak ada berita ditemukan
                      </td>
                    </tr>
                  ) : (
                    newsData.map((news: any) => (
                      <tr key={news.id} className="hover:bg-gray-50">
                        {/* Gambar */}
                        <td className="px-4 py-3">
                          <div className="w-[80px] h-[80px] relative rounded overflow-hidden border bg-gray-100">
                            {news.image ? (
                              <img
                                src={storageUrl(news.image) || ""}
                                alt={news.title}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-gray-400">
                                <svg
                                  className="h-8 w-8"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={1.5}
                                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                                  />
                                </svg>
                              </div>
                            )}
                          </div>
                        </td>
                        {/* Judul */}
                        <td className="px-4 py-3">
                          <Link
                            href={`/news/${news.id}`}
                            className="text-gray-900 font-medium line-clamp-2 max-w-xs hover:text-primary transition"
                          >
                            {news.title}
                          </Link>
                        </td>
                        {/* Tipe */}
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                              news.type === "news"
                                ? "bg-blue-100 text-blue-800"
                                : news.type === "event"
                                  ? "bg-purple-100 text-purple-800"
                                  : "bg-orange-100 text-orange-800"
                            }`}
                          >
                            {news.type === "news"
                              ? "Berita"
                              : news.type === "event"
                                ? "Kegiatan"
                                : "Pengumuman"}
                          </span>
                        </td>
                        {/* Status */}
                        <td className="px-4 py-3">
                          {news.status === "published" ? (
                            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              Published
                            </span>
                          ) : news.status === "draft" ? (
                            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                              Draft
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                              Non Aktif
                            </span>
                          )}
                        </td>
                        {/* Ringkasan */}
                        <td className="px-4 py-3">
                          <span className="text-gray-600 text-sm line-clamp-2 max-w-[200px]">
                            {news.excerpt || "-"}
                          </span>
                        </td>
                        {/* Tanggal */}
                        <td className="px-4 py-3">
                          <span className="text-gray-600 whitespace-nowrap text-sm">
                            {formatDate(news.published_at || news.created_at)}
                          </span>
                        </td>
                        {/* Aksi - Dropdown */}
                        <td className="px-4 py-3">
                          <div className="relative">
                            <button
                              onClick={() =>
                                setOpenDropdown(
                                  openDropdown === news.id ? null : news.id,
                                )
                              }
                              className="p-2 hover:bg-gray-100 rounded-lg transition-colors flex items-center"
                            >
                              <MoreHorizontal className="h-5 w-5 text-gray-500" />
                            </button>
                            {openDropdown === news.id && (
                              <>
                                {/* Backdrop to close dropdown */}
                                <div
                                  className="fixed inset-0 z-10"
                                  onClick={() => setOpenDropdown(null)}
                                />
                                {/* Dropdown menu */}
                                <div className="absolute right-0 top-full mt-1 w-48 bg-white rounded-lg shadow-lg border z-20 py-1">
                                  <Link
                                    href={`/news/${news.id}`}
                                    className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                                    onClick={() => setOpenDropdown(null)}
                                  >
                                    <Eye className="h-4 w-4" />
                                    Detail
                                  </Link>
                                  <Link
                                    href={`/news/${news.id}/edit`}
                                    className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                                    onClick={() => setOpenDropdown(null)}
                                  >
                                    <Edit className="h-4 w-4" />
                                    Edit
                                  </Link>
                                  {news.status === "published" ? (
                                    <button
                                      onClick={() => {
                                        archiveMutation.mutate(news.id);
                                        setOpenDropdown(null);
                                      }}
                                      className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left"
                                    >
                                      <Ban className="h-4 w-4" />
                                      Non Aktifkan
                                    </button>
                                  ) : (
                                    <button
                                      onClick={() => {
                                        publishMutation.mutate(news.id);
                                        setOpenDropdown(null);
                                      }}
                                      className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left"
                                    >
                                      <Send className="h-4 w-4" />
                                      Publish
                                    </button>
                                  )}
                                  <button
                                    onClick={() => {
                                      setDeleteId(news.id);
                                      setOpenDropdown(null);
                                    }}
                                    className="flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-gray-100 w-full text-left"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                    Hapus
                                  </button>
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
                Showing {totalEntries > 0 ? (page - 1) * entriesPerPage + 1 : 0}{" "}
                to {Math.min(page * entriesPerPage, totalEntries)} of{" "}
                {totalEntries} entries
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
                {Array.from({ length: lastPage }, (_, i) => i + 1)
                  .filter(
                    (pageNum) =>
                      pageNum === 1 ||
                      pageNum === lastPage ||
                      Math.abs(pageNum - page) <= 2,
                  )
                  .map((pageNum, idx, arr) => (
                    <span key={pageNum} className="flex items-center">
                      {idx > 0 && arr[idx - 1] !== pageNum - 1 && (
                        <span className="px-1 text-gray-400">...</span>
                      )}
                      <button
                        onClick={() => setPage(pageNum)}
                        className={`px-3 py-1 text-sm border rounded ${
                          page === pageNum
                            ? "bg-primary text-white border-primary font-medium"
                            : "hover:bg-gray-100"
                        }`}
                      >
                        {pageNum}
                      </button>
                    </span>
                  ))}
                <button
                  onClick={() => setPage(page + 1)}
                  disabled={page >= lastPage}
                  className="px-2 py-1 text-sm border rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  ›
                </button>
                <button
                  onClick={() => setPage(lastPage)}
                  disabled={page >= lastPage}
                  className="px-2 py-1 text-sm border rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  »
                </button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Delete Confirmation */}
        <ConfirmDialog
          isOpen={deleteId !== null}
          onClose={() => setDeleteId(null)}
          onConfirm={handleDelete}
          title="Hapus Berita"
          description="Apakah Anda yakin ingin menghapus berita ini? Tindakan ini tidak dapat dibatalkan."
          isLoading={deleteMutation.isPending}
        />
      </div>
    </DashboardLayout>
  );
}
