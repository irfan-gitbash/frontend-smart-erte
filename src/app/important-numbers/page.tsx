"use client";

import { useState } from "react";
import { DashboardLayout } from "@/components/layout";
import {
  Card,
  CardContent,
  Button,
  Modal,
  ConfirmDialog,
} from "@/components/ui";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { importantNumbersApi } from "@/lib/api";
import {
  Plus,
  Phone,
  Edit,
  Trash2,
  MoreHorizontal,
  Ban,
  Send,
  X,
} from "lucide-react";
import type { ImportantNumber } from "@/types";
import toast from "react-hot-toast";

export default function ImportantNumbersPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingNumber, setEditingNumber] = useState<ImportantNumber | null>(
    null,
  );
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [openDropdown, setOpenDropdown] = useState<number | null>(null);
  const [entriesPerPage, setEntriesPerPage] = useState(10);
  const [page, setPage] = useState(1);

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    whatsapp: "",
    status: "published" as "published" | "archived",
  });

  const { data, isLoading } = useQuery({
    queryKey: ["important-numbers", { search }],
    queryFn: async () => {
      const response = await importantNumbersApi.getAll({
        search: search || undefined,
      });
      return response.data.data as ImportantNumber[];
    },
  });

  const createMutation = useMutation({
    mutationFn: (payload: Partial<ImportantNumber>) =>
      importantNumbersApi.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["important-numbers"] });
      toast.success("Nomor penting berhasil ditambahkan");
      handleCloseModal();
    },
    onError: () => {
      toast.error("Gagal menambahkan nomor penting");
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: number;
      data: Partial<ImportantNumber>;
    }) => importantNumbersApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["important-numbers"] });
      toast.success("Nomor penting berhasil diperbarui");
      handleCloseModal();
    },
    onError: () => {
      toast.error("Gagal memperbarui nomor penting");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: importantNumbersApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["important-numbers"] });
      toast.success("Nomor penting berhasil dihapus");
      setDeleteId(null);
    },
    onError: () => {
      toast.error("Gagal menghapus nomor penting");
    },
  });

  const toggleStatusMutation = useMutation({
    mutationFn: ({
      id,
      status,
    }: {
      id: number;
      status: "published" | "archived";
    }) => importantNumbersApi.update(id, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["important-numbers"] });
      toast.success("Status berhasil diperbarui");
    },
    onError: () => {
      toast.error("Gagal mengubah status");
    },
  });

  // Sample data for demonstration
  const sampleNumbers: ImportantNumber[] = [
    {
      id: 1,
      name: "Pemadam Kebakaran",
      phone: "123456",
      whatsapp: "081234567890",
      status: "published",
      created_at: "",
      updated_at: "",
    },
    {
      id: 2,
      name: "Tukang AC",
      phone: "123456",
      whatsapp: "081234567890",
      status: "archived",
      created_at: "",
      updated_at: "",
    },
    {
      id: 3,
      name: "Polisi",
      phone: "110",
      whatsapp: "081111111110",
      status: "published",
      created_at: "",
      updated_at: "",
    },
    {
      id: 4,
      name: "Ambulans",
      phone: "118",
      whatsapp: "081188881188",
      status: "published",
      created_at: "",
      updated_at: "",
    },
    {
      id: 5,
      name: "PLN Gangguan",
      phone: "123",
      whatsapp: "08112312312",
      status: "published",
      created_at: "",
      updated_at: "",
    },
    {
      id: 6,
      name: "Tukang Ledeng",
      phone: "081555666777",
      whatsapp: "081555666777",
      status: "archived",
      created_at: "",
      updated_at: "",
    },
    {
      id: 7,
      name: "PDAM",
      phone: "0221234567",
      whatsapp: "081222333444",
      status: "published",
      created_at: "",
      updated_at: "",
    },
    {
      id: 8,
      name: "Satpam Cluster",
      phone: "081999888777",
      whatsapp: "081999888777",
      status: "published",
      created_at: "",
      updated_at: "",
    },
    {
      id: 9,
      name: "RS Terdekat",
      phone: "0225556667",
      whatsapp: "081666777888",
      status: "published",
      created_at: "",
      updated_at: "",
    },
    {
      id: 10,
      name: "Tukang Listrik",
      phone: "081333444555",
      whatsapp: "081333444555",
      status: "archived",
      created_at: "",
      updated_at: "",
    },
  ];

  // Filter sample data based on search
  const filteredNumbers = (data || sampleNumbers).filter((number: any) => {
    const matchSearch = search
      ? number.name.toLowerCase().includes(search.toLowerCase()) ||
        number.phone.includes(search) ||
        (number.whatsapp && number.whatsapp.includes(search))
      : true;
    return matchSearch;
  });

  const numbersData = filteredNumbers;
  const totalPages = Math.ceil(numbersData.length / entriesPerPage);
  const paginatedData = numbersData.slice(
    (page - 1) * entriesPerPage,
    page * entriesPerPage,
  );

  const handleEdit = (number: any) => {
    setEditingNumber(number);
    setFormData({
      name: number.name,
      phone: number.phone,
      whatsapp: number.whatsapp || "",
      status: number.status,
    });
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingNumber(null);
    setFormData({
      name: "",
      phone: "",
      whatsapp: "",
      status: "published",
    });
  };

  const handleOpenAddModal = () => {
    setEditingNumber(null);
    setFormData({
      name: "",
      phone: "",
      whatsapp: "",
      status: "published",
    });
    setShowModal(true);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row justify-between gap-3 mb-4">
          <h3 className="text-2xl font-bold text-gray-900 m-0">
            Nomor Penting
          </h3>
          <div>
            <Button
              leftIcon={<Plus className="h-4 w-4" />}
              onClick={handleOpenAddModal}
            >
              Tambah Nomor
            </Button>
          </div>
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
                      Nama
                    </th>
                    <th className="text-left px-4 py-3 text-sm font-semibold text-gray-700">
                      Nomor Telepon
                    </th>
                    <th className="text-left px-4 py-3 text-sm font-semibold text-gray-700">
                      Nomor Whatsapp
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
                          <div className="h-4 bg-gray-200 rounded w-32" />
                        </td>
                        <td className="px-4 py-3">
                          <div className="h-4 bg-gray-200 rounded w-24" />
                        </td>
                        <td className="px-4 py-3">
                          <div className="h-4 bg-gray-200 rounded w-28" />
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
                        <Phone className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                        <p>Tidak ada nomor penting</p>
                      </td>
                    </tr>
                  ) : (
                    paginatedData.map((number: any) => (
                      <tr key={number.id} className="hover:bg-gray-50">
                        {/* Nama */}
                        <td className="px-4 py-3">
                          <span className="text-gray-900 font-medium">
                            {number.name}
                          </span>
                        </td>
                        {/* Nomor Telepon */}
                        <td className="px-4 py-3">
                          <a
                            href={`tel:${number.phone}`}
                            className="text-gray-600 hover:text-primary"
                          >
                            {number.phone}
                          </a>
                        </td>
                        {/* Nomor Whatsapp */}
                        <td className="px-4 py-3">
                          <a
                            href={`https://wa.me/${number.whatsapp}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-gray-600 hover:text-green-600"
                          >
                            {number.whatsapp || "-"}
                          </a>
                        </td>
                        {/* Status */}
                        <td className="px-4 py-3">
                          {number.status === "published" ? (
                            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              Published
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                              Non Aktif
                            </span>
                          )}
                        </td>
                        {/* Aksi - Dropdown */}
                        <td className="px-4 py-3">
                          <div className="relative">
                            <button
                              onClick={() =>
                                setOpenDropdown(
                                  openDropdown === number.id ? null : number.id,
                                )
                              }
                              className="p-2 hover:bg-gray-100 rounded-lg transition-colors flex items-center"
                            >
                              <MoreHorizontal className="h-5 w-5 text-gray-500" />
                            </button>
                            {openDropdown === number.id && (
                              <>
                                {/* Backdrop to close dropdown */}
                                <div
                                  className="fixed inset-0 z-10"
                                  onClick={() => setOpenDropdown(null)}
                                />
                                {/* Dropdown menu */}
                                <div className="absolute right-0 top-full mt-1 w-48 bg-white rounded-lg shadow-lg border z-20 py-1">
                                  <button
                                    onClick={() => {
                                      handleEdit(number);
                                      setOpenDropdown(null);
                                    }}
                                    className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left"
                                  >
                                    <Edit className="h-4 w-4" />
                                    Edit
                                  </button>
                                  {number.status === "published" ? (
                                    <button
                                      onClick={() => {
                                        toggleStatusMutation.mutate({
                                          id: number.id,
                                          status: "archived",
                                        });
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
                                        toggleStatusMutation.mutate({
                                          id: number.id,
                                          status: "published",
                                        });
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
                                      setDeleteId(number.id);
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
                Showing{" "}
                {numbersData.length === 0 ? 0 : (page - 1) * entriesPerPage + 1}{" "}
                to {Math.min(page * entriesPerPage, numbersData.length)} of{" "}
                {numbersData.length} entries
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

        {/* Add/Edit Modal */}
        <Modal
          isOpen={showModal}
          onClose={handleCloseModal}
          title={
            editingNumber ? "Edit Nomor Penting" : "Tambahkan Nomor Penting"
          }
          size="md"
        >
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nama
              </label>
              <input
                type="text"
                placeholder="Pemadam Kebakaran"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nomor Telepon
              </label>
              <input
                type="text"
                placeholder="123456"
                value={formData.phone}
                onChange={(e) =>
                  setFormData({ ...formData, phone: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nomor Whatsapp
              </label>
              <input
                type="text"
                placeholder="081234567890"
                value={formData.whatsapp}
                onChange={(e) =>
                  setFormData({ ...formData, whatsapp: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status
              </label>
              <select
                value={formData.status}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    status: e.target.value as "published" | "archived",
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-white"
              >
                <option value="published">Published</option>
                <option value="archived">Non Aktif</option>
              </select>
            </div>

            <div className="flex gap-3 pt-4">
              <Button
                variant="secondary"
                className="flex-1"
                onClick={handleCloseModal}
              >
                Close
              </Button>
              <Button
                className="flex-1"
                onClick={() => {
                  if (editingNumber) {
                    updateMutation.mutate({
                      id: editingNumber.id,
                      data: formData,
                    });
                  } else {
                    createMutation.mutate(formData);
                  }
                }}
                disabled={createMutation.isPending || updateMutation.isPending}
              >
                {createMutation.isPending || updateMutation.isPending
                  ? "Menyimpan..."
                  : "Save changes"}
              </Button>
            </div>
          </div>
        </Modal>

        {/* Delete Confirmation */}
        <ConfirmDialog
          isOpen={deleteId !== null}
          onClose={() => setDeleteId(null)}
          onConfirm={() => deleteId && deleteMutation.mutate(deleteId)}
          title="Hapus Nomor Penting"
          description="Apakah Anda yakin ingin menghapus nomor penting ini?"
          isLoading={deleteMutation.isPending}
        />
      </div>
    </DashboardLayout>
  );
}
