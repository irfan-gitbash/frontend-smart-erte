"use client";

import { useState, useMemo } from "react";
import { DashboardLayout } from "@/components/layout";
import {
  Card,
  CardContent,
  Button,
  Badge,
  Modal,
  Pagination,
  LoadingState,
  EmptyState,
  Avatar,
} from "@/components/ui";
import {
  Edit,
  MoreHorizontal,
  CreditCard,
  Download,
  Search,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  Eye,
  Trash2,
} from "lucide-react";
import {
  useBills,
  useBillStatistics,
  useBillTypes,
  usePayBill,
  useDeleteBill,
} from "@/hooks/useBills";
import { useMembers } from "@/hooks/useMembers";
import type { Bill, Member } from "@/types";
import toast from "react-hot-toast";

// Helper: format number to Rupiah
function formatRupiah(amount: number): string {
  return "Rp" + amount.toLocaleString("id-ID");
}

// Helper: format periode string (e.g. "2025-04" -> "April 2025")
const BULAN = [
  "",
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];
function formatPeriode(periode: string): string {
  if (!periode) return "-";
  const [year, month] = periode.split("-");
  const m = parseInt(month, 10);
  return `${BULAN[m] || month} ${year}`;
}

// Helper: format date
function formatTanggal(dateStr?: string | null): string {
  if (!dateStr) return "-";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return "-";
  const day = d.getDate();
  const month = BULAN[d.getMonth() + 1];
  const year = d.getFullYear();
  const hours = d.getHours().toString().padStart(2, "0");
  const mins = d.getMinutes().toString().padStart(2, "0");
  return `${day} ${month} ${year} ${hours}:${mins}`;
}

// Helper: get current periode as YYYY-MM
function getCurrentPeriode(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

// Status badge mapping
function statusLabel(status: string) {
  switch (status) {
    case "paid":
      return { text: "Lunas", cls: "bg-green-100 text-green-800" };
    case "partial":
      return { text: "Sebagian", cls: "bg-yellow-100 text-yellow-800" };
    case "overdue":
      return { text: "Tunggakan", cls: "bg-red-100 text-red-800" };
    case "pending":
    default:
      return { text: "Belum Bayar", cls: "bg-red-100 text-red-800" };
  }
}

export default function BillsPage() {
  // Filters & pagination state
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [periode, setPeriode] = useState(getCurrentPeriode());
  const perPage = 15;

  // Edit modal state
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editFormData, setEditFormData] = useState({
    nominal: "200.000",
    iuranRutin: "100.000",
    iuranBulanan: "50.000",
    iuranKeamanan: "50.000",
    jatuhTempo: "",
  });

  // Pay modal state
  const [payModalBill, setPayModalBill] = useState<Bill | null>(null);
  const [payAmount, setPayAmount] = useState("");
  const [payMethod, setPayMethod] = useState("Tunai");

  // Detail modal state
  const [detailBill, setDetailBill] = useState<{
    bill: Bill | null;
    member: Member | null;
  } | null>(null);

  // Edit bill modal state
  const [editBillData, setEditBillData] = useState<{
    bill: Bill | null;
    member: Member;
  } | null>(null);
  const [editBillAmount, setEditBillAmount] = useState("");
  const [editBillIuranRutin, setEditBillIuranRutin] = useState("");
  const [editBillIuranBulanan, setEditBillIuranBulanan] = useState("");
  const [editBillIuranKeamanan, setEditBillIuranKeamanan] = useState("");
  const [editBillStatus, setEditBillStatus] = useState("");
  const [editBillPaidAt, setEditBillPaidAt] = useState("");

  // Delete confirmation state
  const [deleteBillData, setDeleteBillData] = useState<{
    bill: Bill;
    member: Member;
  } | null>(null);

  // Fetch members/warga data as primary data source
  const {
    data: membersData,
    isLoading: membersLoading,
    isError: membersError,
  } = useMembers({
    page,
    per_page: perPage,
    search: search || undefined,
  });

  // Fetch ALL bills for the selected period (no pagination, to match with members)
  const {
    data: billsData,
    isLoading: billsLoading,
    isError: billsError,
  } = useBills({
    per_page: 9999,
    periode: periode || undefined,
  });

  // Fetch statistics for the selected period
  const { data: statsData, isLoading: statsLoading } = useBillStatistics({
    periode: periode || undefined,
  });

  // Fetch bill types as fallback
  const { data: billTypesData } = useBillTypes();

  // Pay bill mutation
  const payBillMutation = usePayBill();

  // Delete bill mutation
  const deleteBillMutation = useDeleteBill();

  const members = membersData?.data ?? [];
  const meta = membersData?.meta;
  const allBills = billsData?.data ?? [];

  // Build a map: warga_id -> Bill for quick lookup
  const billByMemberId = useMemo(() => {
    const map = new Map<number, Bill>();
    allBills.forEach((bill) => {
      map.set(bill.warga_id, bill);
    });
    return map;
  }, [allBills]);

  // Combine members with their bills, apply status filter
  const filteredMembers = useMemo(() => {
    if (!statusFilter) return members;
    return members.filter((member) => {
      const bill = billByMemberId.get(member.id);
      if (!bill) {
        // No bill = belum bayar (pending)
        return statusFilter === "pending";
      }
      return bill.status === statusFilter;
    });
  }, [members, billByMemberId, statusFilter]);

  const stats = statsData?.statistics;
  const billTypeInfo =
    statsData?.bill_type ??
    (billTypesData && billTypesData.length > 0 ? billTypesData[0] : null);

  // Handle number input formatting
  const handleEditFormFieldChange =
    (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
      let value = e.target.value.replace(/[^\d]/g, "");
      if (value) {
        value = value.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
      }
      const updated = { ...editFormData, [field]: value };
      // Auto-calculate total nominal
      const parseNum = (v: string) =>
        parseInt(v.replace(/[^\d]/g, ""), 10) || 0;
      const total =
        parseNum(field === "iuranRutin" ? value : updated.iuranRutin) +
        parseNum(field === "iuranBulanan" ? value : updated.iuranBulanan) +
        parseNum(field === "iuranKeamanan" ? value : updated.iuranKeamanan);
      updated.nominal =
        total > 0
          ? total.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")
          : "0";
      setEditFormData(updated);
    };

  const handleNominalChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/[^\d]/g, "");
    if (value) {
      value = value.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    }
    setEditFormData({ ...editFormData, nominal: value });
  };

  // Handle pay bill
  const handlePayBill = () => {
    if (!payModalBill) return;
    const amount = parseInt(payAmount.replace(/[^\d]/g, ""), 10);
    if (!amount || amount <= 0) {
      toast.error("Masukkan nominal pembayaran yang valid");
      return;
    }
    const formData = new FormData();
    formData.append("amount", String(amount));
    formData.append("payment_method", payMethod);
    payBillMutation.mutate(
      { id: payModalBill.id, data: formData },
      {
        onSuccess: () => {
          setPayModalBill(null);
          setPayAmount("");
        },
      },
    );
  };

  // Handle pay amount formatting
  const handlePayAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/[^\d]/g, "");
    if (value) {
      value = value.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    }
    setPayAmount(value);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <h3 className="text-2xl font-bold text-gray-900 m-0">Iuran Rutin</h3>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" className="btn btn-outline-primary">
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
            <Button
              className="btn btn-primary bg-primary text-white hover:bg-primary-dark"
              onClick={() => setIsEditModalOpen(true)}
            >
              <Edit className="w-4 h-4 mr-2" />
              Edit Iuran
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
          {/* Nominal Iuran */}
          <Card className="border-0 shadow h-full">
            <CardContent className="p-6">
              <h6 className="text-sm font-medium text-gray-600 mb-2">
                Nominal Iuran
              </h6>
              <h4 className="text-2xl font-bold text-blue-600 mb-1">
                Rp{editFormData.nominal || "0"}
              </h4>
              <small className="text-gray-500 m-0 mt-1 block">
                {billTypeInfo
                  ? `Jatuh tempo per tanggal ${editFormData.jatuhTempo || (billTypeInfo.due_date ?? "-")}`
                  : editFormData.jatuhTempo
                    ? `Jatuh tempo per tanggal ${editFormData.jatuhTempo}`
                    : "Belum ada jenis iuran"}
              </small>
            </CardContent>
          </Card>

          {/* Lunas */}
          <Card className="border-0 shadow h-full">
            <CardContent className="p-6">
              <h6 className="text-sm font-medium text-gray-600 mb-2 truncate">
                Lunas {formatPeriode(periode)}
              </h6>
              <h4 className="text-2xl font-bold text-blue-600 mb-1">
                {statsLoading ? "..." : `${stats?.paid_count ?? 0} Warga`}
              </h4>
              <small className="text-gray-500 m-0">
                Total {stats ? formatRupiah(stats.collected_amount) : "-"}
              </small>
            </CardContent>
          </Card>

          {/* Belum Dibayar */}
          <Card className="border-0 shadow h-full">
            <CardContent className="p-6">
              <h6 className="text-sm font-medium text-gray-600 mb-2 truncate">
                Belum Dibayar {formatPeriode(periode)}
              </h6>
              <h4 className="text-2xl font-bold text-yellow-500 mb-1">
                {statsLoading ? "..." : `${stats?.pending_count ?? 0} Warga`}
              </h4>
              <small className="text-gray-500 m-0">
                Total {stats ? formatRupiah(stats.pending_amount) : "-"}
              </small>
            </CardContent>
          </Card>

          {/* Tunggakan */}
          <Card className="border-0 shadow h-full">
            <CardContent className="p-6">
              <h6 className="text-sm font-medium text-gray-600 mb-2">
                Tunggakan
              </h6>
              <h4 className="text-2xl font-bold text-red-500 mb-1">
                {statsLoading ? "..." : `${stats?.overdue_count ?? 0} Warga`}
              </h4>
              <p className="text-gray-500 text-sm m-0">
                Periode {formatPeriode(periode)}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row items-start md:items-center gap-3">
          {/* Search */}
          <div className="relative w-full md:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              className="form-input block w-full pl-10 pr-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-primary focus:border-primary"
              placeholder="Cari warga atau unit..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>

          {/* Periode filter */}
          <input
            type="month"
            className="form-input block w-full md:w-48 px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-primary focus:border-primary"
            value={periode}
            onChange={(e) => {
              setPeriode(e.target.value);
              setPage(1);
            }}
          />

          {/* Status filter */}
          <select
            className="form-input block w-full md:w-48 px-3 py-2 text-sm border border-gray-300 rounded-md focus:ring-primary focus:border-primary"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="">Semua Status</option>
            <option value="paid">Lunas</option>
            <option value="pending">Belum Bayar</option>
            <option value="partial">Sebagian</option>
            <option value="overdue">Tunggakan</option>
          </select>
        </div>

        {/* Table Section */}
        <div className="row">
          <div className="col-12 lg:col-12 w-full">
            <Card className="border-0 shadow">
              <CardContent className="p-0">
                {membersLoading || billsLoading ? (
                  <div className="p-8 text-center text-gray-500">
                    Memuat data warga &amp; iuran...
                  </div>
                ) : membersError || billsError ? (
                  <div className="p-8 text-center text-red-500 flex flex-col items-center gap-2">
                    <AlertCircle className="w-8 h-8" />
                    <span>
                      Gagal memuat data. Pastikan server backend aktif.
                    </span>
                  </div>
                ) : filteredMembers.length === 0 ? (
                  <div className="p-8 text-center text-gray-500">
                    Tidak ada data warga untuk periode ini.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table
                      className="table min-w-full divide-y divide-gray-200"
                      id="tableBills"
                    >
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Periode
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Warga
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Unit Tinggal
                          </th>
                          <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Nominal
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Metode Bayar
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Tanggal Bayar
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Status
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Aksi
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {filteredMembers.map((member: Member) => {
                          const bill = billByMemberId.get(member.id);
                          const st = bill
                            ? statusLabel(bill.status)
                            : statusLabel("pending");
                          return (
                            <tr
                              key={member.id}
                              className="hover:bg-gray-50 transition-colors"
                            >
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {formatPeriode(periode)}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                <div className="flex items-center gap-2 mb-1">
                                  <div className="relative w-8 h-8 rounded-full overflow-hidden flex-shrink-0 bg-gray-200 flex items-center justify-center text-xs font-bold text-gray-600">
                                    {member.nama_lengkap
                                      .charAt(0)
                                      .toUpperCase()}
                                  </div>
                                  <span>{member.nama_lengkap}</span>
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {member.unit_tinggal ?? "-"}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-right">
                                {bill
                                  ? formatRupiah(bill.amount)
                                  : billTypeInfo
                                    ? formatRupiah(billTypeInfo.amount)
                                    : "-"}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {bill
                                  ? ((bill as any).payment_method ?? "-")
                                  : "-"}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {bill ? formatTanggal(bill.paid_at) : "-"}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm">
                                <span
                                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${st.cls}`}
                                >
                                  {st.text}
                                </span>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                <div className="relative group">
                                  <button className="text-gray-400 hover:text-gray-600 bg-gray-100 p-1 rounded">
                                    <MoreHorizontal className="w-5 h-5" />
                                  </button>
                                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-10 hidden group-hover:block border border-gray-100">
                                    {/* Detail */}
                                    <button
                                      onClick={() => {
                                        setDetailBill({
                                          bill: bill ?? null,
                                          member,
                                        });
                                      }}
                                      className="w-full text-left block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2"
                                    >
                                      <Eye className="w-4 h-4" />
                                      Detail
                                    </button>
                                    {/* Edit */}
                                    <button
                                      onClick={() => {
                                        setEditBillData({
                                          bill: bill ?? null,
                                          member,
                                        });
                                        const defaultAmount = bill
                                          ? bill.amount
                                              .toString()
                                              .replace(
                                                /\B(?=(\d{3})+(?!\d))/g,
                                                ".",
                                              )
                                          : billTypeInfo
                                            ? billTypeInfo.amount
                                                .toString()
                                                .replace(
                                                  /\B(?=(\d{3})+(?!\d))/g,
                                                  ".",
                                                )
                                            : "";
                                        // Pre-fill iuran fields from configured defaults
                                        const iuranRutinVal =
                                          editFormData.iuranRutin || "0";
                                        const iuranBulananVal =
                                          editFormData.iuranBulanan || "0";
                                        const iuranKeamananVal =
                                          editFormData.iuranKeamanan || "0";
                                        setEditBillIuranRutin(iuranRutinVal);
                                        setEditBillIuranBulanan(
                                          iuranBulananVal,
                                        );
                                        setEditBillIuranKeamanan(
                                          iuranKeamananVal,
                                        );
                                        // Calculate total from breakdown
                                        const parseN = (v: string) =>
                                          parseInt(
                                            v.replace(/[^\d]/g, ""),
                                            10,
                                          ) || 0;
                                        const totalCalc =
                                          parseN(iuranRutinVal) +
                                          parseN(iuranBulananVal) +
                                          parseN(iuranKeamananVal);
                                        setEditBillAmount(
                                          totalCalc > 0
                                            ? totalCalc
                                                .toString()
                                                .replace(
                                                  /\B(?=(\d{3})+(?!\d))/g,
                                                  ".",
                                                )
                                            : defaultAmount,
                                        );
                                        setEditBillStatus(
                                          bill?.status ?? "pending",
                                        );
                                        setEditBillPaidAt(
                                          bill?.paid_at
                                            ? bill.paid_at.slice(0, 16)
                                            : "",
                                        );
                                      }}
                                      className="w-full text-left block px-4 py-2 text-sm text-blue-700 hover:bg-blue-50 flex items-center gap-2"
                                    >
                                      <Edit className="w-4 h-4" />
                                      Edit
                                    </button>
                                    {/* Pelunasan Tunai */}
                                    {bill && bill.status !== "paid" && (
                                      <button
                                        onClick={() => {
                                          setPayModalBill(bill);
                                          setPayAmount(
                                            bill.remaining_amount
                                              ? bill.remaining_amount
                                                  .toString()
                                                  .replace(
                                                    /\B(?=(\d{3})+(?!\d))/g,
                                                    ".",
                                                  )
                                              : "",
                                          );
                                        }}
                                        className="w-full text-left block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2"
                                      >
                                        <CreditCard className="w-4 h-4" />
                                        Buat Pelunasan Tunai
                                      </button>
                                    )}
                                    {/* Delete */}
                                    {bill && (
                                      <button
                                        onClick={() => {
                                          setDeleteBillData({ bill, member });
                                        }}
                                        className="w-full text-left block px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                                      >
                                        <Trash2 className="w-4 h-4" />
                                        Hapus
                                      </button>
                                    )}
                                  </div>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Pagination */}
                {meta && meta.last_page > 1 && (
                  <div className="flex items-center justify-between px-6 py-3 border-t border-gray-200">
                    <div className="text-sm text-gray-500">
                      Menampilkan {meta.from} - {meta.to} dari {meta.total} data
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        disabled={page <= 1}
                        onClick={() => setPage(page - 1)}
                        className="p-2 rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      {Array.from({ length: meta.last_page }, (_, i) => i + 1)
                        .filter(
                          (p) =>
                            p === 1 ||
                            p === meta.last_page ||
                            Math.abs(p - page) <= 1,
                        )
                        .reduce((acc: (number | string)[], p, idx, arr) => {
                          if (idx > 0 && p - (arr[idx - 1] as number) > 1) {
                            acc.push("...");
                          }
                          acc.push(p);
                          return acc;
                        }, [])
                        .map((p, idx) =>
                          typeof p === "string" ? (
                            <span
                              key={`dot-${idx}`}
                              className="px-2 text-gray-400"
                            >
                              ...
                            </span>
                          ) : (
                            <button
                              key={p}
                              onClick={() => setPage(p)}
                              className={`px-3 py-1 rounded text-sm ${
                                p === page
                                  ? "bg-primary text-white"
                                  : "hover:bg-gray-100 text-gray-700"
                              }`}
                            >
                              {p}
                            </button>
                          ),
                        )}
                      <button
                        disabled={page >= (meta.last_page ?? 1)}
                        onClick={() => setPage(page + 1)}
                        className="p-2 rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Modal Edit Bills */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit Iuran"
      >
        <form>
          <div className="mb-4">
            <label
              htmlFor="iuranRutin"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Iuran Rutin
            </label>
            <div className="relative rounded-md shadow-sm">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <span className="text-gray-500 sm:text-sm">Rp</span>
              </div>
              <input
                type="text"
                className="form-input block w-full sm:text-sm border-gray-300 rounded-md focus:ring-primary focus:border-primary"
                style={{ paddingLeft: "2.5rem" }}
                id="iuranRutin"
                value={editFormData.iuranRutin}
                onChange={handleEditFormFieldChange("iuranRutin")}
                placeholder="0"
              />
            </div>
          </div>
          <div className="mb-4">
            <label
              htmlFor="iuranBulanan"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Iuran Bulanan
            </label>
            <div className="relative rounded-md shadow-sm">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <span className="text-gray-500 sm:text-sm">Rp</span>
              </div>
              <input
                type="text"
                className="form-input block w-full sm:text-sm border-gray-300 rounded-md focus:ring-primary focus:border-primary"
                style={{ paddingLeft: "2.5rem" }}
                id="iuranBulanan"
                value={editFormData.iuranBulanan}
                onChange={handleEditFormFieldChange("iuranBulanan")}
                placeholder="0"
              />
            </div>
          </div>
          <div className="mb-4">
            <label
              htmlFor="iuranKeamanan"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Iuran Keamanan
            </label>
            <div className="relative rounded-md shadow-sm">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <span className="text-gray-500 sm:text-sm">Rp</span>
              </div>
              <input
                type="text"
                className="form-input block w-full sm:text-sm border-gray-300 rounded-md focus:ring-primary focus:border-primary"
                style={{ paddingLeft: "2.5rem" }}
                id="iuranKeamanan"
                value={editFormData.iuranKeamanan}
                onChange={handleEditFormFieldChange("iuranKeamanan")}
                placeholder="0"
              />
            </div>
          </div>
          <div className="mb-4 bg-blue-50 rounded-lg p-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">
                Total Nominal Iuran
              </span>
              <span className="text-lg font-bold text-blue-600">
                Rp{editFormData.nominal}
              </span>
            </div>
          </div>
          <div className="mb-4">
            <label
              htmlFor="billDate"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Jatuh Tempo Setiap Tanggal
            </label>
            <select
              className="form-input block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm rounded-md"
              id="billDate"
              value={editFormData.jatuhTempo}
              onChange={(e) =>
                setEditFormData({ ...editFormData, jatuhTempo: e.target.value })
              }
            >
              <option value="" disabled>
                Pilih tanggal
              </option>
              {Array.from({ length: 31 }, (_, i) => i + 1).map((date) => (
                <option key={date} value={date}>
                  {date}
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-2 mt-6">
            <Button
              variant="secondary"
              onClick={() => setIsEditModalOpen(false)}
            >
              Batal
            </Button>
            <Button className="btn-primary">Simpan</Button>
          </div>
        </form>
      </Modal>

      {/* Modal Detail Iuran */}
      <Modal
        isOpen={!!detailBill}
        onClose={() => setDetailBill(null)}
        title="Detail Iuran"
      >
        {detailBill && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-xs text-gray-500 mb-1">Warga</p>
                <p className="text-sm font-semibold text-gray-900">
                  {detailBill.member?.nama_lengkap ?? "-"}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">Unit Tinggal</p>
                <p className="text-sm font-semibold text-gray-900">
                  {detailBill.member?.unit_tinggal ?? "-"}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">NIK</p>
                <p className="text-sm font-semibold text-gray-900">
                  {detailBill.member?.nik ?? "-"}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">No. WhatsApp</p>
                <p className="text-sm font-semibold text-gray-900">
                  {detailBill.member?.nomor_whatsapp ?? "-"}
                </p>
              </div>
            </div>
            <hr className="border-gray-200" />
            {detailBill.bill ? (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs text-gray-500 mb-1">Periode</p>
                  <p className="text-sm font-semibold text-gray-900">
                    {formatPeriode(detailBill.bill.periode)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Status</p>
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusLabel(detailBill.bill.status).cls}`}
                  >
                    {statusLabel(detailBill.bill.status).text}
                  </span>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Nominal Tagihan</p>
                  <p className="text-sm font-semibold text-gray-900">
                    {formatRupiah(detailBill.bill.amount)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Sudah Dibayar</p>
                  <p className="text-sm font-semibold text-green-600">
                    {formatRupiah(detailBill.bill.paid_amount)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Sisa Tagihan</p>
                  <p className="text-sm font-semibold text-red-600">
                    {formatRupiah(detailBill.bill.remaining_amount)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Jatuh Tempo</p>
                  <p className="text-sm font-semibold text-gray-900">
                    {formatTanggal(detailBill.bill.due_date)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Metode Bayar</p>
                  <p className="text-sm font-semibold text-gray-900">
                    {(detailBill.bill as any).payment_method ?? "-"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Tanggal Bayar</p>
                  <p className="text-sm font-semibold text-gray-900">
                    {formatTanggal(detailBill.bill.paid_at)}
                  </p>
                </div>
              </div>
            ) : (
              <div className="text-center py-4 text-gray-500 text-sm">
                Belum ada tagihan untuk periode {formatPeriode(periode)}
              </div>
            )}
            <div className="flex justify-end mt-4">
              <Button variant="secondary" onClick={() => setDetailBill(null)}>
                Tutup
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal Edit Bill */}
      <Modal
        isOpen={!!editBillData}
        onClose={() => setEditBillData(null)}
        title={editBillData?.bill ? "Edit Tagihan" : "Tambah Tagihan"}
      >
        {editBillData && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                const amount = parseInt(
                  editBillAmount.replace(/[^\d]/g, ""),
                  10,
                );
                if (!amount || amount <= 0) {
                  toast.error("Nominal harus lebih dari 0");
                  return;
                }
                const { billsApi, billTypesApi } = await import("@/lib/api");
                if (editBillData.bill) {
                  // Update existing bill
                  await billsApi.update(editBillData.bill.id, {
                    amount,
                    status: editBillStatus,
                    paid_at: editBillPaidAt || null,
                  });
                  toast.success("Tagihan berhasil diperbarui");
                } else {
                  // Create new bill for this specific member
                  let billTypeId = billTypeInfo?.id;

                  // Auto-create default bill type if none exists
                  if (!billTypeId) {
                    try {
                      const res = await billTypesApi.create({
                        name: "Iuran Rutin",
                        amount: amount,
                        due_date: 10,
                        is_recurring: true,
                        is_active: true,
                        description: "Iuran rutin bulanan warga",
                      });
                      billTypeId = res.data?.data?.id ?? res.data?.id;
                    } catch (btErr: any) {
                      console.error("Failed to create bill type:", btErr);
                      toast.error("Gagal membuat jenis iuran otomatis");
                      return;
                    }
                  }

                  if (!billTypeId) {
                    toast.error("Jenis iuran belum dikonfigurasi");
                    return;
                  }

                  const createRes = await billsApi.create({
                    bill_type_id: billTypeId,
                    periode: periode,
                    member_ids: [editBillData.member.id],
                  });

                  // After creation, update with custom values if amount differs
                  const billsRes = await billsApi.getAll({
                    periode: periode,
                    warga_id: editBillData.member.id,
                    per_page: 1,
                  });
                  const newBill = (billsRes.data?.data ?? [])[0];
                  if (newBill) {
                    await billsApi.update(newBill.id, {
                      amount,
                      status: editBillStatus,
                      paid_at: editBillPaidAt || null,
                    });
                  }
                  toast.success("Tagihan berhasil dibuat");
                }
                setEditBillData(null);
                // Refetch bills
                window.location.reload();
              } catch (err: any) {
                const errors = err.response?.data?.errors;
                if (errors && typeof errors === "object") {
                  const messages = Object.values(errors).flat().join(", ");
                  toast.error(messages || "Gagal menyimpan tagihan");
                } else {
                  toast.error(
                    err.response?.data?.message || "Gagal menyimpan tagihan",
                  );
                }
                console.error("Bill save error:", err.response?.data);
              }
            }}
          >
            <div className="mb-3">
              <p className="text-sm text-gray-600">
                Warga: <strong>{editBillData.member.nama_lengkap}</strong>
              </p>
              <p className="text-sm text-gray-600">
                Periode:{" "}
                <strong>
                  {editBillData.bill
                    ? formatPeriode(editBillData.bill.periode)
                    : formatPeriode(periode)}
                </strong>
              </p>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Iuran Rutin
              </label>
              <div className="relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <span className="text-gray-500 sm:text-sm">Rp</span>
                </div>
                <input
                  type="text"
                  className="form-input block w-full sm:text-sm border-gray-300 rounded-md focus:ring-primary focus:border-primary"
                  style={{ paddingLeft: "2.5rem" }}
                  value={editBillIuranRutin}
                  onChange={(e) => {
                    let value = e.target.value.replace(/[^\d]/g, "");
                    if (value) {
                      value = value.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
                    }
                    setEditBillIuranRutin(value);
                    // Auto-calculate total
                    const parseNum = (v: string) =>
                      parseInt(v.replace(/[^\d]/g, ""), 10) || 0;
                    const total =
                      parseNum(value) +
                      parseNum(editBillIuranBulanan) +
                      parseNum(editBillIuranKeamanan);
                    setEditBillAmount(
                      total > 0
                        ? total.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")
                        : "0",
                    );
                  }}
                  placeholder="0"
                />
              </div>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Iuran Bulanan
              </label>
              <div className="relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <span className="text-gray-500 sm:text-sm">Rp</span>
                </div>
                <input
                  type="text"
                  className="form-input block w-full sm:text-sm border-gray-300 rounded-md focus:ring-primary focus:border-primary"
                  style={{ paddingLeft: "2.5rem" }}
                  value={editBillIuranBulanan}
                  onChange={(e) => {
                    let value = e.target.value.replace(/[^\d]/g, "");
                    if (value) {
                      value = value.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
                    }
                    setEditBillIuranBulanan(value);
                    const parseNum = (v: string) =>
                      parseInt(v.replace(/[^\d]/g, ""), 10) || 0;
                    const total =
                      parseNum(editBillIuranRutin) +
                      parseNum(value) +
                      parseNum(editBillIuranKeamanan);
                    setEditBillAmount(
                      total > 0
                        ? total.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")
                        : "0",
                    );
                  }}
                  placeholder="0"
                />
              </div>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Iuran Keamanan
              </label>
              <div className="relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <span className="text-gray-500 sm:text-sm">Rp</span>
                </div>
                <input
                  type="text"
                  className="form-input block w-full sm:text-sm border-gray-300 rounded-md focus:ring-primary focus:border-primary"
                  style={{ paddingLeft: "2.5rem" }}
                  value={editBillIuranKeamanan}
                  onChange={(e) => {
                    let value = e.target.value.replace(/[^\d]/g, "");
                    if (value) {
                      value = value.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
                    }
                    setEditBillIuranKeamanan(value);
                    const parseNum = (v: string) =>
                      parseInt(v.replace(/[^\d]/g, ""), 10) || 0;
                    const total =
                      parseNum(editBillIuranRutin) +
                      parseNum(editBillIuranBulanan) +
                      parseNum(value);
                    setEditBillAmount(
                      total > 0
                        ? total.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")
                        : "0",
                    );
                  }}
                  placeholder="0"
                />
              </div>
            </div>
            <div className="mb-4 bg-blue-50 rounded-lg p-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">
                  Total Nominal Tagihan
                </span>
                <span className="text-lg font-bold text-blue-600">
                  Rp{editBillAmount}
                </span>
              </div>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tanggal Bayar
              </label>
              <input
                type="datetime-local"
                className="form-input block w-full px-3 py-2 text-sm border-gray-300 rounded-md focus:ring-primary focus:border-primary"
                value={editBillPaidAt}
                onChange={(e) => setEditBillPaidAt(e.target.value)}
              />
              <p className="text-xs text-gray-400 mt-1">
                Kosongkan jika belum melakukan pembayaran
              </p>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status
              </label>
              <select
                className="form-input block w-full px-3 py-2 text-sm border-gray-300 rounded-md focus:ring-primary focus:border-primary"
                value={editBillStatus}
                onChange={(e) => setEditBillStatus(e.target.value)}
              >
                <option value="pending">Belum Bayar</option>
                <option value="partial">Sebagian</option>
                <option value="paid">Lunas</option>
                <option value="overdue">Tunggakan</option>
              </select>
            </div>
            <div className="flex justify-end gap-2 mt-6">
              <Button
                variant="secondary"
                type="button"
                onClick={() => setEditBillData(null)}
              >
                Batal
              </Button>
              <Button className="btn-primary" type="submit">
                Simpan
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Modal Konfirmasi Hapus */}
      <Modal
        isOpen={!!deleteBillData}
        onClose={() => setDeleteBillData(null)}
        title="Hapus Tagihan"
      >
        {deleteBillData && (
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                <Trash2 className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <p className="text-sm text-gray-900 font-medium">
                  Apakah Anda yakin ingin menghapus tagihan ini?
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Tindakan ini tidak dapat dibatalkan.
                </p>
              </div>
            </div>
            <div className="bg-gray-50 rounded-lg p-3 mb-4">
              <p className="text-sm text-gray-600">
                Warga: <strong>{deleteBillData.member.nama_lengkap}</strong>
              </p>
              <p className="text-sm text-gray-600">
                Periode:{" "}
                <strong>{formatPeriode(deleteBillData.bill.periode)}</strong>
              </p>
              <p className="text-sm text-gray-600">
                Nominal:{" "}
                <strong>{formatRupiah(deleteBillData.bill.amount)}</strong>
              </p>
            </div>
            <div className="flex justify-end gap-2">
              <Button
                variant="secondary"
                onClick={() => setDeleteBillData(null)}
              >
                Batal
              </Button>
              <Button
                className="bg-red-600 text-white hover:bg-red-700"
                disabled={deleteBillMutation.isPending}
                onClick={() => {
                  deleteBillMutation.mutate(deleteBillData.bill.id, {
                    onSuccess: () => {
                      setDeleteBillData(null);
                    },
                  });
                }}
              >
                {deleteBillMutation.isPending ? "Menghapus..." : "Hapus"}
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal Pelunasan */}
      <Modal
        isOpen={!!payModalBill}
        onClose={() => setPayModalBill(null)}
        title="Pelunasan Iuran"
      >
        {payModalBill && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handlePayBill();
            }}
          >
            <div className="mb-4">
              <p className="text-sm text-gray-600 mb-1">
                Warga:{" "}
                <strong>{payModalBill.member?.nama_lengkap ?? "-"}</strong>
              </p>
              <p className="text-sm text-gray-600 mb-1">
                Periode: <strong>{formatPeriode(payModalBill.periode)}</strong>
              </p>
              <p className="text-sm text-gray-600">
                Sisa Tagihan:{" "}
                <strong>{formatRupiah(payModalBill.remaining_amount)}</strong>
              </p>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nominal Bayar
              </label>
              <div className="relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <span className="text-gray-500 sm:text-sm">Rp</span>
                </div>
                <input
                  type="text"
                  className="form-input block w-full sm:text-sm border-gray-300 rounded-md focus:ring-primary focus:border-primary"
                  style={{ paddingLeft: "2.5rem" }}
                  value={payAmount}
                  onChange={handlePayAmountChange}
                  placeholder="0"
                />
              </div>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Metode Pembayaran
              </label>
              <select
                className="form-input block w-full px-3 py-2 text-sm border-gray-300 rounded-md focus:ring-primary focus:border-primary"
                value={payMethod}
                onChange={(e) => setPayMethod(e.target.value)}
              >
                <option value="Tunai">Tunai</option>
                <option value="Transfer">Transfer</option>
                <option value="QRIS">QRIS</option>
              </select>
            </div>
            <div className="flex justify-end gap-2 mt-6">
              <Button
                variant="secondary"
                type="button"
                onClick={() => setPayModalBill(null)}
              >
                Batal
              </Button>
              <Button
                className="btn-primary"
                type="submit"
                disabled={payBillMutation.isPending}
              >
                {payBillMutation.isPending ? "Memproses..." : "Bayar"}
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </DashboardLayout>
  );
}
