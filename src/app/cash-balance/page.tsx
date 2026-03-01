"use client";

import { useState, useMemo } from "react";
import { DashboardLayout } from "@/components/layout";
import {
  Card,
  CardContent,
  Button,
  DataTable,
  Badge,
  Modal,
  Pagination,
} from "@/components/ui";
import {
  Upload,
  Download,
  Plus,
  Search,
  ArrowUp,
  ArrowDown,
  Clock,
  Pencil,
  Trash2,
} from "lucide-react";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import Swal from "sweetalert2";

import {
  useCashBalance,
  useCashBalanceSummary,
  useCreateCashBalance,
  useUpdateCashBalance,
  useDeleteCashBalance,
} from "@/hooks/useCashBalance";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { CashBalance } from "@/types";

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
);

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: { mode: "index" as const, intersect: false },
  },
  scales: {
    x: { display: false },
    y: { display: false },
  },
  interaction: {
    mode: "nearest" as const,
    axis: "x" as const,
    intersect: false,
  },
};

const defaultFormData = {
  date: "",
  description: "",
  amount: "",
  type: "income" as string,
  category: "Umum",
};

export default function CashBalancePage() {
  // --- State ---
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<CashBalance | null>(null);
  const [formData, setFormData] = useState(defaultFormData);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // --- API Hooks ---
  const { data: cashBalanceData, isLoading } = useCashBalance({
    page: currentPage,
    per_page: itemsPerPage,
    search: searchTerm || undefined,
  });

  const { data: summaryData } = useCashBalanceSummary();

  const createMutation = useCreateCashBalance();
  const updateMutation = useUpdateCashBalance();
  const deleteMutation = useDeleteCashBalance();

  // --- Derived data ---
  const transactions: CashBalance[] = useMemo(
    () => cashBalanceData?.data ?? [],
    [cashBalanceData],
  );
  const meta = cashBalanceData?.meta;
  const totalPages = meta?.last_page ?? 1;

  const totalBalance = summaryData?.total_balance ?? 0;
  const periodIncome = summaryData?.period?.income ?? 0;
  const periodExpense = summaryData?.period?.expense ?? 0;

  // --- Chart data from summary ---
  const balanceChartData = {
    labels: [""],
    datasets: [
      {
        label: "Saldo Kas",
        data: [totalBalance],
        borderColor: "#0D6EFD",
        backgroundColor: "rgba(13, 110, 253, 0.1)",
        fill: true,
        tension: 0.4,
        pointRadius: 0,
        pointHoverRadius: 6,
      },
    ],
  };

  const incomeChartData = {
    labels: [""],
    datasets: [
      {
        label: "Pemasukan",
        data: [periodIncome],
        borderColor: "#198754",
        backgroundColor: "rgba(25, 135, 84, 0.1)",
        fill: true,
        tension: 0.4,
        pointRadius: 0,
        pointHoverRadius: 6,
      },
    ],
  };

  const outcomeChartData = {
    labels: [""],
    datasets: [
      {
        label: "Pengeluaran",
        data: [periodExpense],
        borderColor: "#dc3545",
        backgroundColor: "rgba(220, 53, 69, 0.1)",
        fill: true,
        tension: 0.4,
        pointRadius: 0,
        pointHoverRadius: 6,
      },
    ],
  };

  // --- Handlers ---
  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/[^\d]/g, "");
    if (value) {
      value = value.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    }
    setFormData({ ...formData, amount: value });
  };

  const openAddModal = () => {
    setEditingItem(null);
    setFormData(defaultFormData);
    setIsModalOpen(true);
  };

  const openEditModal = (item: CashBalance) => {
    setEditingItem(item);
    setFormData({
      date: item.transaction_date?.split("T")[0] ?? "",
      description: item.description,
      amount: String(Math.round(Number(item.amount))).replace(
        /\B(?=(\d{3})+(?!\d))/g,
        ".",
      ),
      type: item.type,
      category: item.category || "Umum",
    });
    setIsModalOpen(true);
  };

  const handleSaveTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    setIsModalOpen(false);

    Swal.fire({
      title: editingItem
        ? "Yakin ubah transaksi ini?"
        : "Yakin simpan transaksi?",
      text: "Pastikan data yang dimasukkan sudah benar.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: editingItem ? "Ya, Ubah" : "Ya, Simpan",
      cancelButtonText: "Batal",
    }).then((result) => {
      if (result.isConfirmed) {
        const rawAmount = formData.amount.replace(/\./g, "");
        const fd = new FormData();
        fd.append("transaction_date", formData.date);
        fd.append("description", formData.description);
        fd.append("amount", rawAmount);
        fd.append("type", formData.type);
        fd.append("category", formData.category);

        if (editingItem) {
          // PUT via _method since FormData
          fd.append("_method", "PUT");
          updateMutation.mutate(
            { id: editingItem.id, data: fd },
            {
              onSuccess: () => {
                Swal.fire({
                  title: "Berhasil",
                  text: "Transaksi berhasil diperbarui",
                  icon: "success",
                  confirmButtonColor: "#3085d6",
                });
                setFormData(defaultFormData);
                setEditingItem(null);
              },
            },
          );
        } else {
          createMutation.mutate(fd, {
            onSuccess: () => {
              Swal.fire({
                title: "Berhasil",
                text: "Transaksi berhasil disimpan",
                icon: "success",
                confirmButtonColor: "#3085d6",
              });
              setFormData(defaultFormData);
            },
          });
        }
      } else {
        setIsModalOpen(true);
      }
    });
  };

  const handleDelete = (item: CashBalance) => {
    Swal.fire({
      title: "Hapus transaksi ini?",
      html: `<p class="text-sm text-gray-600">Keterangan: <strong>${item.description}</strong><br/>Jumlah: <strong>${formatCurrency(Number(item.amount))}</strong></p>`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Ya, Hapus",
      cancelButtonText: "Batal",
    }).then((result) => {
      if (result.isConfirmed) {
        deleteMutation.mutate(item.id, {
          onSuccess: () => {
            Swal.fire({
              title: "Dihapus!",
              text: "Transaksi berhasil dihapus.",
              icon: "success",
              confirmButtonColor: "#3085d6",
            });
          },
        });
      }
    });
  };

  // --- Table Columns ---
  const columns = [
    {
      key: "transaction_date",
      header: "Tanggal",
      render: (item: CashBalance) =>
        item.transaction_date ? formatDate(item.transaction_date) : "-",
    },
    {
      key: "description",
      header: "Keterangan",
      render: (item: CashBalance) => (
        <span className="max-w-[250px] truncate block">{item.description}</span>
      ),
    },
    {
      key: "amount",
      header: "Jumlah",
      render: (item: CashBalance) => (
        <span
          className={`font-mono font-semibold ${
            item.type === "income" ? "text-green-600" : "text-red-500"
          }`}
        >
          {item.type === "income" ? "+" : "-"}{" "}
          {formatCurrency(Number(item.amount))}
        </span>
      ),
    },
    {
      key: "type",
      header: "Tipe Transaksi",
      render: (item: CashBalance) => (
        <Badge
          variant={item.type === "income" ? "success" : "danger"}
          className="rounded-full"
        >
          {item.type === "income" ? "Pemasukan" : "Pengeluaran"}
        </Badge>
      ),
    },
    {
      key: "actions",
      header: "Aksi",
      render: (item: CashBalance) => (
        <div className="flex items-center gap-1">
          <Button
            size="sm"
            variant="ghost"
            className="h-8 w-8 p-0 text-blue-600 hover:text-blue-800"
            onClick={() => openEditModal(item)}
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="h-8 w-8 p-0 text-red-500 hover:text-red-700"
            onClick={() => handleDelete(item)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <h3 className="text-2xl font-bold text-gray-900 m-0">Saldo Kas</h3>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <Button variant="outline" className="gap-2">
              <Upload className="h-4 w-4" /> Import
            </Button>
            <Button variant="outline" className="gap-2">
              <Download className="h-4 w-4" /> Export
            </Button>
            <Button className="gap-2" onClick={openAddModal}>
              <Plus className="h-4 w-4" /> Tambah Transaksi
            </Button>
          </div>
        </div>

        {/* Info Cards with Charts */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Saldo Kas */}
          <Card className="border-0 shadow-md h-full">
            <CardContent className="p-4 flex flex-col justify-between h-full">
              <div className="mb-4">
                <h6 className="text-sm font-medium text-gray-600 mb-1">
                  Saldo Kas Bulan Ini
                </h6>
                <div className="flex items-center gap-1">
                  <h4 className="text-2xl font-bold text-gray-900">
                    {formatCurrency(totalBalance)}
                  </h4>
                  {totalBalance >= 0 ? (
                    <ArrowUp className="h-5 w-5 text-green-500" />
                  ) : (
                    <ArrowDown className="h-5 w-5 text-red-500" />
                  )}
                </div>
              </div>
              <div className="h-[60px] w-full mb-2">
                <Line data={balanceChartData} options={chartOptions} />
              </div>
              <small className="text-xs text-gray-500 flex items-center gap-1 mt-auto">
                <Clock className="h-3 w-3" /> update otomatis dari data
              </small>
            </CardContent>
          </Card>

          {/* Pemasukan */}
          <Card className="border-0 shadow-md h-full">
            <CardContent className="p-4 flex flex-col justify-between h-full">
              <div className="mb-4">
                <h6 className="text-sm font-medium text-gray-600 mb-1">
                  Pemasukan Bulan Ini
                </h6>
                <div className="flex items-center gap-1">
                  <h4 className="text-2xl font-bold text-green-600">
                    {formatCurrency(periodIncome)}
                  </h4>
                  <ArrowUp className="h-5 w-5 text-green-500" />
                </div>
              </div>
              <div className="h-[60px] w-full mb-2">
                <Line data={incomeChartData} options={chartOptions} />
              </div>
              <small className="text-xs text-gray-500 flex items-center gap-1 mt-auto">
                <Clock className="h-3 w-3" /> update otomatis dari data
              </small>
            </CardContent>
          </Card>

          {/* Pengeluaran */}
          <Card className="border-0 shadow-md h-full">
            <CardContent className="p-4 flex flex-col justify-between h-full">
              <div className="mb-4">
                <h6 className="text-sm font-medium text-gray-600 mb-1">
                  Pengeluaran Bulan Ini
                </h6>
                <div className="flex items-center gap-1">
                  <h4 className="text-2xl font-bold text-red-500">
                    {formatCurrency(periodExpense)}
                  </h4>
                  <ArrowDown className="h-5 w-5 text-red-500" />
                </div>
              </div>
              <div className="h-[60px] w-full mb-2">
                <Line data={outcomeChartData} options={chartOptions} />
              </div>
              <small className="text-xs text-gray-500 flex items-center gap-1 mt-auto">
                <Clock className="h-3 w-3" /> update otomatis dari data
              </small>
            </CardContent>
          </Card>
        </div>

        {/* Table Section */}
        <Card className="border-0 shadow-md">
          <div className="p-4 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600">Show</span>
              <select
                className="px-2 py-1 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={itemsPerPage}
                onChange={(e) => {
                  setItemsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
              <span className="text-sm text-gray-600">entries</span>
            </div>
            <div className="relative">
              <input
                type="text"
                placeholder="Cari transaksi..."
                className="pl-8 pr-3 py-1 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
              />
              <Search className="w-4 h-4 text-gray-400 absolute left-2 top-1/2 transform -translate-y-1/2" />
            </div>
          </div>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <span className="ml-3 text-gray-500">Memuat data...</span>
              </div>
            ) : transactions.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                <p className="text-lg font-medium">Belum ada transaksi</p>
                <p className="text-sm">
                  Klik &quot;Tambah Transaksi&quot; untuk mencatat data baru.
                </p>
              </div>
            ) : (
              <DataTable
                columns={columns}
                data={transactions}
                keyExtractor={(item) => item.id}
              />
            )}
          </CardContent>
          {totalPages > 1 && (
            <div className="p-4 border-t border-gray-100">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
              />
            </div>
          )}
        </Card>

        {/* Add / Edit Transaction Modal */}
        <Modal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setEditingItem(null);
          }}
          title={editingItem ? "Edit Transaksi" : "Tambah Transaksi"}
          size="lg"
        >
          <form onSubmit={handleSaveTransaction} className="space-y-4">
            <div>
              <label
                htmlFor="transactionDate"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Tanggal
              </label>
              <input
                type="date"
                id="transactionDate"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
                value={formData.date}
                onChange={(e) =>
                  setFormData({ ...formData, date: e.target.value })
                }
              />
            </div>

            <div>
              <label
                htmlFor="transactionDescription"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Keterangan
              </label>
              <input
                type="text"
                id="transactionDescription"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Masukkan keterangan transaksi"
                required
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
              />
            </div>

            <div>
              <label
                htmlFor="transactionAmount"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Jumlah
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <span className="text-gray-500 font-medium">Rp</span>
                </div>
                <input
                  type="text"
                  id="transactionAmount"
                  className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="0"
                  required
                  value={formData.amount}
                  onChange={handleAmountChange}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="transactionType"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Tipe Transaksi
              </label>
              <select
                id="transactionType"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
                value={formData.type}
                onChange={(e) =>
                  setFormData({ ...formData, type: e.target.value })
                }
              >
                <option value="income">Pemasukan</option>
                <option value="expense">Pengeluaran</option>
              </select>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
              <Button
                variant="outline"
                type="button"
                onClick={() => {
                  setIsModalOpen(false);
                  setEditingItem(null);
                }}
              >
                Batal
              </Button>
              <Button
                type="submit"
                disabled={createMutation.isPending || updateMutation.isPending}
              >
                {createMutation.isPending || updateMutation.isPending
                  ? "Menyimpan..."
                  : editingItem
                    ? "Perbarui"
                    : "Simpan"}
              </Button>
            </div>
          </form>
        </Modal>
      </div>
    </DashboardLayout>
  );
}
