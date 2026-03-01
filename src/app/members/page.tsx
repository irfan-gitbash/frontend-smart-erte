"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { DashboardLayout } from "@/components/layout";
import {
  Card,
  CardContent,
  Button,
  Input,
  Badge,
  DataTable,
  Pagination,
  ConfirmDialog,
  Avatar,
  Modal,
  Select,
} from "@/components/ui";
import {
  useMembers,
  useDeleteMember,
  useCreateMember,
  useMemberStatistics,
} from "@/hooks/useMembers";
import {
  Search,
  Plus,
  Eye,
  Edit,
  Trash2,
  Users,
  Download,
  Upload,
  UserCircle,
  Heart,
  Flag,
  ArrowLeftRight,
  Home,
  MoreHorizontal,
  Link as LinkIcon,
  Unlink,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import type { Member } from "@/types";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from "chart.js";
import { Bar, Doughnut } from "react-chartjs-2";

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
);

// Stats data - will be replaced with API data
const defaultStatsData = {
  totalWarga: 0,
  lakiLaki: 0,
  perempuan: 0,
  jumlahKeluarga: 0,
  wargaMeninggal: 0,
  wargaPindah: 0,
};

export default function MembersPage() {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [ageFilter, setAgeFilter] = useState("all");
  const [ownershipFilter, setOwnershipFilter] = useState("all");
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [entriesPerPage, setEntriesPerPage] = useState(10);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Form state for add member - synced with warga table fields
  const [formData, setFormData] = useState({
    nama_lengkap: "", // 1. Nama Lengkap
    nik: "", // 2. NIK
    kk: "", // 3. Nomor KK
    unit_tinggal: "", // 4. Unit Tinggal
    status_kepemilikan: "pemilik", // 5. Status Kepemilikan
    status_kependudukan: "penduduk", // 6. Status Kependudukan
    sebagai: "Warga", // 7. Sebagai
    tempat_lahir: "", // 8. Tempat Lahir
    tanggal_lahir: "", // 9. Tanggal Lahir
    // 10. Usia - computed
    // 11. Kategori - computed
    jenis_kelamin: "L", // 12. Jenis Kelamin
    agama: "Islam", // 13. Agama
    status_perkawinan: "Kawin", // 14. Status Perkawinan
    status_dalam_warga: "Kepala Keluarga", // 15. Status dalam Warga
    pekerjaan: "", // 16. Pekerjaan
    nomor_whatsapp: "", // 17. Nomor Whatsapp
    alamat_ktp: "", // 18. Alamat KTP
    terhubung_aplikasi: false, // 19. Terhubung Aplikasi
    tagihan: "", // 20. Tagihan
    keterangan: "", // 21. Keterangan
  });

  // Calculate age and category
  const calculateAge = (dateString: string) => {
    if (!dateString) return "";
    const today = new Date();
    const birthDate = new Date(dateString);
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const getCategory = (age: number | string) => {
    if (age === "") return "";
    const ageNum = Number(age);
    if (ageNum <= 5) return "Balita";
    if (ageNum <= 12) return "Anak-anak";
    if (ageNum <= 18) return "Remaja";
    if (ageNum <= 60) return "Dewasa";
    return "Lansia";
  };

  const age = calculateAge(formData.tanggal_lahir);
  const category = getCategory(age);

  const { data, isLoading, error, isError } = useMembers({
    page,
    per_page: entriesPerPage,
    search,
    status: "",
  });

  // Get statistics from API
  const { data: statisticsData } = useMemberStatistics();

  // Map statistics to statsData format
  const statsData = {
    totalWarga: statisticsData?.total || 0,
    lakiLaki: statisticsData?.by_gender?.L || 0,
    perempuan: statisticsData?.by_gender?.P || 0,
    jumlahKeluarga: Math.ceil((statisticsData?.total || 0) / 4),
    wargaMeninggal: statisticsData?.inactive || 0,
    wargaPindah: 0,
  };

  const deleteMutation = useDeleteMember();
  const createMutation = useCreateMember();

  const handleDelete = () => {
    if (deleteId) {
      deleteMutation.mutate(deleteId, {
        onSuccess: () => setDeleteId(null),
      });
    }
  };

  const resetFilters = () => {
    setAgeFilter("all");
    setOwnershipFilter("all");
    setSearch("");
  };

  const handleAddMember = async () => {
    // Validate required fields
    if (
      !formData.nama_lengkap ||
      !formData.nik ||
      !formData.status_kepemilikan
    ) {
      toast.error("Mohon lengkapi data wajib (Nama, NIK, Status Kepemilikan)");
      return;
    }

    // Validate NIK length
    if (formData.nik.length !== 16) {
      toast.error("NIK harus terdiri dari 16 digit");
      return;
    }

    // Validate KK length if provided
    if (formData.kk && formData.kk.length !== 16) {
      toast.error("Nomor KK harus terdiri dari 16 digit");
      return;
    }

    try {
      const payload = new FormData();

      // All 18 fields mapped to warga table columns
      payload.append("nama_lengkap", formData.nama_lengkap);
      payload.append("nik", formData.nik);
      payload.append("jenis_kelamin", formData.jenis_kelamin);
      payload.append("status_kepemilikan", formData.status_kepemilikan);
      payload.append("status_kependudukan", formData.status_kependudukan);

      // Optional fields - only append if not empty
      if (formData.kk && formData.kk.length === 16)
        payload.append("kk", formData.kk);
      if (formData.unit_tinggal)
        payload.append("unit_tinggal", formData.unit_tinggal);
      if (formData.sebagai) payload.append("sebagai", formData.sebagai);
      if (formData.tempat_lahir)
        payload.append("tempat_lahir", formData.tempat_lahir);
      if (formData.tanggal_lahir)
        payload.append("tanggal_lahir", formData.tanggal_lahir);
      if (formData.agama) payload.append("agama", formData.agama);
      if (formData.status_perkawinan)
        payload.append("status_perkawinan", formData.status_perkawinan);
      if (formData.status_dalam_warga)
        payload.append("status_dalam_warga", formData.status_dalam_warga);
      if (formData.pekerjaan) payload.append("pekerjaan", formData.pekerjaan);
      if (formData.nomor_whatsapp)
        payload.append("nomor_whatsapp", formData.nomor_whatsapp);
      if (formData.alamat_ktp)
        payload.append("alamat_ktp", formData.alamat_ktp);
      payload.append(
        "terhubung_aplikasi",
        formData.terhubung_aplikasi ? "1" : "0",
      );
      if (formData.tagihan) payload.append("tagihan", formData.tagihan);
      if (formData.keterangan)
        payload.append("keterangan", formData.keterangan);

      await createMutation.mutateAsync(payload);

      // Success! Close modal and reset form
      toast.success("Warga berhasil ditambahkan!");
      setIsAddModalOpen(false);
      setFormData({
        nama_lengkap: "",
        nik: "",
        kk: "",
        unit_tinggal: "",
        status_kepemilikan: "pemilik",
        status_kependudukan: "penduduk",
        sebagai: "Warga",
        tempat_lahir: "",
        tanggal_lahir: "",
        jenis_kelamin: "L",
        agama: "Islam",
        status_perkawinan: "Kawin",
        status_dalam_warga: "Kepala Keluarga",
        pekerjaan: "",
        nomor_whatsapp: "",
        alamat_ktp: "",
        terhubung_aplikasi: false,
        tagihan: "",
        keterangan: "",
      });
    } catch (error: any) {
      console.error("Failed to create member:", error);
      const errorMessage =
        error.response?.data?.message ||
        error.response?.data?.errors?.nik?.[0] ||
        "Gagal menambahkan warga. Silakan coba lagi.";
      toast.error(errorMessage);
    }
  };

  useEffect(() => {
    setPage(1);
  }, [search, entriesPerPage, ageFilter, ownershipFilter]);

  // Use API data - transform to display format
  const members = data?.data || [];
  const totalPages = data?.meta?.last_page || 0;
  const totalItems = data?.meta?.total || 0;

  // Transform API members to display format using new field names
  const transformedMembers = members.map((member: any) => {
    return {
      id: member.id,
      registrationDate: member.created_at
        ? new Date(member.created_at).toLocaleDateString("id-ID", {
            day: "numeric",
            month: "long",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          })
        : "-",
      nama_lengkap: member.nama_lengkap,
      nik: member.nik,
      kk: member.kk || "-",
      unit_tinggal: member.unit_tinggal || "-",
      status_kepemilikan: member.status_kepemilikan?.toUpperCase() || "PEMILIK",
      status_kependudukan: member.status_kependudukan || "penduduk",
      sebagai: member.sebagai || "Warga",
      tempat_lahir: member.tempat_lahir || "-",
      tanggal_lahir: member.tanggal_lahir
        ? new Date(member.tanggal_lahir).toLocaleDateString("id-ID", {
            day: "numeric",
            month: "short",
            year: "2-digit",
          })
        : "-",
      usia: member.usia ?? "-",
      kategori: member.kategori || "-",
      jenis_kelamin: member.jenis_kelamin === "L" ? "Laki-laki" : "Perempuan",
      agama: member.agama || "-",
      status_perkawinan: member.status_perkawinan || "-",
      status_dalam_warga: member.status_dalam_warga || "-",
      pekerjaan: member.pekerjaan || "-",
      nomor_whatsapp: member.nomor_whatsapp || "-",
      alamat_ktp: member.alamat_ktp || "-",
      appConnected: !!member.terhubung_aplikasi,
      billStatus: member.tagihan || "-",
      notes: member.keterangan || "-",
    };
  });

  // For local filtering (client-side)
  const filteredMembers = transformedMembers.filter((member: any) => {
    let ageMatch = true;
    let ownershipMatch = true;

    // Age filter (client-side)
    if (ageFilter !== "all") {
      const memberAge = member.usia;
      if (typeof memberAge === "number") {
        if (ageFilter === "balita") ageMatch = memberAge >= 0 && memberAge <= 5;
        else if (ageFilter === "anak")
          ageMatch = memberAge >= 6 && memberAge <= 12;
        else if (ageFilter === "remaja")
          ageMatch = memberAge >= 13 && memberAge <= 18;
        else if (ageFilter === "dewasa")
          ageMatch = memberAge >= 19 && memberAge <= 60;
        else if (ageFilter === "lansia") ageMatch = memberAge > 60;
      } else {
        ageMatch = false;
      }
    }

    // Ownership filter (client-side)
    if (ownershipFilter !== "all") {
      ownershipMatch = member.status_kepemilikan === ownershipFilter;
    }

    return ageMatch && ownershipMatch;
  });

  // Chart data for age distribution
  const ageChartData = {
    labels: ["<5", "6-12", "13-18", "19-60", ">60"],
    datasets: [
      {
        label: "Jumlah Penduduk",
        backgroundColor: "#0d6efd",
        borderColor: "#0d6efd",
        data: [5, 15, 20, 30, 25],
      },
    ],
  };

  const ageChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: "top" as const,
      },
      title: {
        display: true,
        text: "Berdasarkan Usia",
        align: "start" as const,
        color: "#212529",
        font: {
          size: 16,
          family: "Roboto",
          weight: "bold" as const,
        },
        padding: {
          top: 10,
          bottom: 10,
        },
      },
    },
    scales: {
      x: {
        beginAtZero: true,
      },
      y: {
        beginAtZero: true,
      },
    },
  };

  // Chart data for house ownership
  const ownershipChartData = {
    labels: ["Pemilik", "Sewa"],
    datasets: [
      {
        data: [
          statsData.totalWarga > 0
            ? statisticsData?.by_status_kepemilikan?.pemilik || 0
            : 10,
          statsData.totalWarga > 0
            ? statisticsData?.by_status_kepemilikan?.penyewa || 0
            : 20,
        ],
        backgroundColor: ["#0d6efd", "#FC7300"],
      },
    ],
  };

  const ownershipChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        display: true,
        position: "right" as const,
        labels: {
          usePointStyle: true,
        },
      },
      title: {
        display: true,
        text: "Status Kepemilikan Rumah",
        align: "start" as const,
        color: "#212529",
        font: {
          size: 16,
          family: "Roboto",
          weight: "bold" as const,
        },
        padding: {
          top: 10,
          bottom: 10,
        },
      },
    },
  };

  // Chart data for house occupancy
  const occupancyChartData = {
    labels: ["Terisi", "Kosong"],
    datasets: [
      {
        data: [10, 20],
        backgroundColor: ["#1F8A70", "#999999"],
      },
    ],
  };

  const occupancyChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        display: true,
        position: "right" as const,
        labels: {
          usePointStyle: true,
        },
      },
      title: {
        display: true,
        text: "Status Keterisian Rumah",
        align: "start" as const,
        color: "#212529",
        font: {
          size: 16,
          family: "Roboto",
          weight: "bold" as const,
        },
        padding: {
          top: 10,
          bottom: 10,
        },
      },
    },
  };

  // Table columns matching the 18 fields
  const columns = [
    {
      key: "registrationDate",
      header: "Tanggal Pendaftaran",
      render: (member: any) => (
        <span className="text-sm text-gray-600">{member.registrationDate}</span>
      ),
    },
    {
      key: "nama_lengkap",
      header: "Nama Lengkap",
      render: (member: any) => (
        <div className="flex items-center gap-2">
          <span className="font-medium">{member.nama_lengkap}</span>
        </div>
      ),
    },
    {
      key: "nik",
      header: "NIK",
      render: (member: any) => (
        <span className="text-xs font-mono">{member.nik}</span>
      ),
    },
    {
      key: "kk",
      header: "Nomor KK",
      render: (member: any) => (
        <span className="text-xs font-mono">{member.kk}</span>
      ),
    },
    {
      key: "unit_tinggal",
      header: "Unit Tinggal",
      render: (member: any) => member.unit_tinggal,
    },
    {
      key: "status_kepemilikan",
      header: "Status Kepemilikan",
      render: (member: any) => member.status_kepemilikan,
    },
    {
      key: "status_kependudukan",
      header: "Status Kependudukan",
      render: (member: any) => (
        <span className="capitalize">
          {member.status_kependudukan?.replace("_", " ")}
        </span>
      ),
    },
    {
      key: "sebagai",
      header: "Sebagai",
      render: (member: any) => member.sebagai,
    },
    {
      key: "tempat_lahir",
      header: "Tempat Lahir",
      render: (member: any) => member.tempat_lahir,
    },
    {
      key: "tanggal_lahir",
      header: "Tanggal Lahir",
      render: (member: any) => member.tanggal_lahir,
    },
    {
      key: "usia",
      header: "Usia",
      render: (member: any) => (
        <span>
          {typeof member.usia === "number" ? `${member.usia} thn` : "-"}
        </span>
      ),
    },
    {
      key: "kategori",
      header: "Kategori",
      render: (member: any) => member.kategori,
    },
    {
      key: "jenis_kelamin",
      header: "Jenis Kelamin",
      render: (member: any) => member.jenis_kelamin,
    },
    {
      key: "agama",
      header: "Agama",
      render: (member: any) => member.agama,
    },
    {
      key: "status_perkawinan",
      header: "Status Perkawinan",
      render: (member: any) => member.status_perkawinan,
    },
    {
      key: "status_dalam_warga",
      header: "Status dalam Warga",
      render: (member: any) => member.status_dalam_warga,
    },
    {
      key: "pekerjaan",
      header: "Pekerjaan",
      render: (member: any) => member.pekerjaan,
    },
    {
      key: "nomor_whatsapp",
      header: "Nomor Whatsapp",
      render: (member: any) => member.nomor_whatsapp,
    },
    {
      key: "alamat_ktp",
      header: "Alamat KTP",
      className: "max-w-[200px]",
      render: (member: any) => (
        <span className="text-xs text-gray-600 line-clamp-2">
          {member.alamat_ktp}
        </span>
      ),
    },
    {
      key: "appConnected",
      header: "Terhubung Aplikasi",
      render: (member: any) => (
        <span
          className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-white ${
            member.appConnected ? "bg-blue-500" : "bg-gray-400"
          }`}
        >
          {member.appConnected ? (
            <LinkIcon className="w-3 h-3" />
          ) : (
            <Unlink className="w-3 h-3" />
          )}
        </span>
      ),
    },
    {
      key: "billStatus",
      header: "Tagihan",
      render: (member: any) => {
        const status = member.billStatus;
        let variant: "success" | "danger" | "warning" | "info" = "info";
        if (status === "Lunas") variant = "success";
        else if (status === "Belum Lunas") variant = "danger";
        else if (status === "Sebagian") variant = "warning";
        return <Badge variant={variant}>{status}</Badge>;
      },
    },
    {
      key: "notes",
      header: "Keterangan",
      render: (member: any) => member.notes,
    },
    {
      key: "actions",
      header: "Aksi",
      render: (member: any) => (
        <div className="flex items-center gap-2">
          <Link
            href={`/members/${member.id}`}
            className="inline-flex items-center justify-center px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-lg text-gray-600 transition-colors"
            title="Lihat Detail"
          >
            <Eye className="w-4 h-4 mr-1" />
            <span className="text-sm">Detail</span>
          </Link>
          <Link
            href={`/members/${member.id}/edit`}
            className="inline-flex items-center justify-center p-1.5 bg-green-100 hover:bg-green-200 rounded-lg text-green-600 transition-colors"
            title="Edit"
          >
            <Edit className="w-4 h-4" />
          </Link>
          <button
            onClick={() => setDeleteId(member.id)}
            className="inline-flex items-center justify-center p-1.5 bg-red-100 hover:bg-red-200 rounded-lg text-red-600 transition-colors"
            title="Hapus"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <h1 className="text-2xl font-bold text-gray-900">Warga</h1>
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="outline" leftIcon={<Upload className="h-4 w-4" />}>
              Import
            </Button>
            <Button
              variant="outline"
              leftIcon={<Download className="h-4 w-4" />}
            >
              Export
            </Button>
            <Button
              leftIcon={<Plus className="h-4 w-4" />}
              onClick={() => setIsAddModalOpen(true)}
            >
              Tambah Warga
            </Button>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Total Warga */}
          <Card className="border-0 shadow-md">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <UserCircle className="w-8 h-8 text-blue-500" />
                <div>
                  <h6 className="text-sm text-gray-600">Total Warga</h6>
                  <h4 className="text-2xl font-bold text-blue-500">
                    {statsData.totalWarga}
                  </h4>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Laki-Laki */}
          <Card className="border-0 shadow-md">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 flex items-center justify-center text-blue-500">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="32"
                    height="32"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="10" cy="14" r="5" />
                    <path d="M19 5l-4.5 4.5" />
                    <path d="M15 5h4v4" />
                  </svg>
                </div>
                <div>
                  <h6 className="text-sm text-gray-600">Laki-Laki</h6>
                  <h4 className="text-2xl font-bold text-blue-500">
                    {statsData.lakiLaki}
                  </h4>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Perempuan */}
          <Card className="border-0 shadow-md">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 flex items-center justify-center text-blue-500">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="32"
                    height="32"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="12" cy="8" r="5" />
                    <path d="M12 13v8" />
                    <path d="M9 18h6" />
                  </svg>
                </div>
                <div>
                  <h6 className="text-sm text-gray-600">Perempuan</h6>
                  <h4 className="text-2xl font-bold text-blue-500">
                    {statsData.perempuan}
                  </h4>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Jumlah Keluarga */}
          <Card className="border-0 shadow-md">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Users className="w-8 h-8 text-yellow-500" />
                <div>
                  <h6 className="text-sm text-gray-600">Jumlah Keluarga</h6>
                  <h4 className="text-2xl font-bold text-yellow-500">
                    {statsData.jumlahKeluarga}
                  </h4>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Warga Meninggal */}
          <Card className="border-0 shadow-md">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Flag className="w-8 h-8 text-red-500" />
                <div>
                  <h6 className="text-sm text-gray-600">Warga Meninggal</h6>
                  <h4 className="text-2xl font-bold text-red-500">
                    {statsData.wargaMeninggal}
                  </h4>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Warga Pindah */}
          <Card className="border-0 shadow-md">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <ArrowLeftRight className="w-8 h-8 text-cyan-500" />
                <div>
                  <h6 className="text-sm text-gray-600">Warga Pindah</h6>
                  <h4 className="text-2xl font-bold text-cyan-500">
                    {statsData.wargaPindah}
                  </h4>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Chart: Age Distribution */}
          <Card className="border-0 shadow-md">
            <CardContent className="p-4">
              <div style={{ height: "200px" }}>
                <Bar data={ageChartData} options={ageChartOptions} />
              </div>
            </CardContent>
          </Card>

          {/* Chart: House Ownership */}
          <Card className="border-0 shadow-md">
            <CardContent className="p-4">
              <div style={{ height: "200px" }}>
                <Doughnut
                  data={ownershipChartData}
                  options={ownershipChartOptions}
                />
              </div>
            </CardContent>
          </Card>

          {/* Chart: House Occupancy */}
          <Card className="border-0 shadow-md">
            <CardContent className="p-4">
              <div style={{ height: "200px" }}>
                <Doughnut
                  data={occupancyChartData}
                  options={occupancyChartOptions}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Table with Filters */}
        <Card className="border-0 shadow-md">
          {/* Filters */}
          <div className="p-4 border-b border-gray-100 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">Show</span>
                <select
                  value={entriesPerPage}
                  onChange={(e) => setEntriesPerPage(Number(e.target.value))}
                  className="px-2 py-1 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value={10}>10</option>
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                  <option value={100}>100</option>
                </select>
                <span className="text-sm text-gray-600">entries</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">Search:</span>
                <div className="relative">
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-8 pr-3 py-1 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Search..."
                  />
                  <Search className="w-4 h-4 text-gray-400 absolute left-2 top-1/2 transform -translate-y-1/2" />
                </div>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-semibold text-gray-700">
                Filter Berdasarkan:
              </span>
              <select
                value={ageFilter}
                onChange={(e) => setAgeFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              >
                <option value="all">Semua Usia</option>
                <option value="balita">Balita (0-5 tahun)</option>
                <option value="anak">Anak-anak (6-12 tahun)</option>
                <option value="remaja">Remaja (13-18 tahun)</option>
                <option value="dewasa">Dewasa (19-60 tahun)</option>
                <option value="lansia">Lansia (&gt; 60 tahun)</option>
              </select>
              <select
                value={ownershipFilter}
                onChange={(e) => setOwnershipFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              >
                <option value="all">Semua Status Kepemilikan</option>
                <option value="PEMILIK">Pemilik</option>
                <option value="SEWA">Sewa</option>
              </select>
              <Button variant="outline" onClick={resetFilters}>
                Reset Filter
              </Button>
            </div>
          </div>

          {/* Table */}
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    {columns.map((column) => (
                      <th
                        key={column.key}
                        className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap"
                      >
                        {column.header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {isLoading ? (
                    <tr>
                      <td
                        colSpan={columns.length}
                        className="px-4 py-8 text-center text-gray-500"
                      >
                        Memuat data...
                      </td>
                    </tr>
                  ) : isError ? (
                    <tr>
                      <td
                        colSpan={columns.length}
                        className="px-4 py-8 text-center text-red-500"
                      >
                        Gagal memuat data. Pastikan server backend berjalan.
                      </td>
                    </tr>
                  ) : filteredMembers.length === 0 ? (
                    <tr>
                      <td
                        colSpan={columns.length}
                        className="px-4 py-8 text-center text-gray-500"
                      >
                        Tidak ada data warga
                      </td>
                    </tr>
                  ) : (
                    filteredMembers.map((member: any) => (
                      <tr
                        key={member.id}
                        className="hover:bg-gray-50 transition-colors"
                      >
                        {columns.map((column) => (
                          <td
                            key={column.key}
                            className={`px-4 py-3 whitespace-nowrap text-sm text-gray-900 ${
                              (column as any).className || ""
                            }`}
                          >
                            {column.render(member)}
                          </td>
                        ))}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
          {totalPages > 1 && (
            <div className="p-4 border-t border-gray-100 flex justify-end">
              <Pagination
                currentPage={page}
                totalPages={totalPages}
                onPageChange={setPage}
              />
            </div>
          )}
        </Card>

        {/* Add Member Modal - All 18 fields */}
        <Modal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          title="Tambah Warga"
          size="xl"
        >
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              handleAddMember();
            }}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* 1. Nama Lengkap */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nama Lengkap *
                </label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Masukkan nama lengkap sesuai KTP"
                  value={formData.nama_lengkap}
                  onChange={(e) =>
                    setFormData({ ...formData, nama_lengkap: e.target.value })
                  }
                />
              </div>

              {/* 2. NIK */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  NIK *
                </label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="16 digit NIK"
                  maxLength={16}
                  value={formData.nik}
                  onChange={(e) =>
                    setFormData({ ...formData, nik: e.target.value })
                  }
                />
              </div>

              {/* 3. Nomor KK */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nomor KK
                </label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="16 digit No KK"
                  maxLength={16}
                  value={formData.kk}
                  onChange={(e) =>
                    setFormData({ ...formData, kk: e.target.value })
                  }
                />
              </div>

              {/* 4. Unit Tinggal */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Unit Tinggal
                </label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Cth. Blok A No. 1"
                  value={formData.unit_tinggal}
                  onChange={(e) =>
                    setFormData({ ...formData, unit_tinggal: e.target.value })
                  }
                />
              </div>

              {/* 5. Status Kepemilikan */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status Kepemilikan *
                </label>
                <select
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={formData.status_kepemilikan}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      status_kepemilikan: e.target.value,
                    })
                  }
                >
                  <option value="pemilik">Pemilik</option>
                  <option value="penyewa">Penyewa</option>
                </select>
              </div>

              {/* 6. Status Kependudukan */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status Kependudukan *
                </label>
                <select
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={formData.status_kependudukan}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      status_kependudukan: e.target.value,
                    })
                  }
                >
                  <option value="penduduk">Penduduk</option>
                  <option value="non_penduduk">Non Penduduk</option>
                </select>
              </div>

              {/* 7. Sebagai */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Sebagai
                </label>
                <select
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={formData.sebagai}
                  onChange={(e) =>
                    setFormData({ ...formData, sebagai: e.target.value })
                  }
                >
                  <option value="Warga">Warga</option>
                  <option value="Ketua RT">Ketua RT</option>
                  <option value="Sekretaris">Sekretaris</option>
                  <option value="Bendahara">Bendahara</option>
                </select>
              </div>

              {/* 8. Tempat Lahir */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tempat Lahir
                </label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Kota Lahir"
                  value={formData.tempat_lahir}
                  onChange={(e) =>
                    setFormData({ ...formData, tempat_lahir: e.target.value })
                  }
                />
              </div>

              {/* 9. Tanggal Lahir */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tanggal Lahir
                </label>
                <input
                  type="date"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={formData.tanggal_lahir}
                  onChange={(e) =>
                    setFormData({ ...formData, tanggal_lahir: e.target.value })
                  }
                />
              </div>

              {/* 10. Usia (Read Only) */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Usia
                </label>
                <input
                  type="text"
                  readOnly
                  className="w-full px-3 py-2 border border-gray-100 bg-gray-50 rounded-lg text-gray-500 cursor-not-allowed"
                  value={age ? `${age} tahun` : "-"}
                />
              </div>

              {/* 11. Kategori (Read Only) */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Kategori
                </label>
                <input
                  type="text"
                  readOnly
                  className="w-full px-3 py-2 border border-gray-100 bg-gray-50 rounded-lg text-gray-500 cursor-not-allowed"
                  value={category || "-"}
                />
              </div>

              {/* 12. Jenis Kelamin */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Jenis Kelamin *
                </label>
                <select
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={formData.jenis_kelamin}
                  onChange={(e) =>
                    setFormData({ ...formData, jenis_kelamin: e.target.value })
                  }
                >
                  <option value="L">Laki-laki</option>
                  <option value="P">Perempuan</option>
                </select>
              </div>

              {/* 13. Agama */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Agama
                </label>
                <select
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={formData.agama}
                  onChange={(e) =>
                    setFormData({ ...formData, agama: e.target.value })
                  }
                >
                  <option value="Islam">Islam</option>
                  <option value="Kristen">Kristen</option>
                  <option value="Katolik">Katolik</option>
                  <option value="Hindu">Hindu</option>
                  <option value="Buddha">Buddha</option>
                  <option value="Konghucu">Konghucu</option>
                </select>
              </div>

              {/* 14. Status Perkawinan */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status Perkawinan
                </label>
                <select
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={formData.status_perkawinan}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      status_perkawinan: e.target.value,
                    })
                  }
                >
                  <option value="Kawin">Kawin</option>
                  <option value="Belum Kawin">Belum Kawin</option>
                  <option value="Cerai Hidup">Cerai Hidup</option>
                  <option value="Cerai Mati">Cerai Mati</option>
                </select>
              </div>

              {/* 15. Status dalam Warga */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status dalam Warga
                </label>
                <select
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={formData.status_dalam_warga}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      status_dalam_warga: e.target.value,
                    })
                  }
                >
                  <option value="Kepala Keluarga">Kepala Keluarga</option>
                  <option value="Istri">Istri</option>
                  <option value="Anak">Anak</option>
                  <option value="Famili Lain">Famili Lain</option>
                </select>
              </div>

              {/* 16. Pekerjaan */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Pekerjaan
                </label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Pekerjaan"
                  value={formData.pekerjaan}
                  onChange={(e) =>
                    setFormData({ ...formData, pekerjaan: e.target.value })
                  }
                />
              </div>

              {/* 17. Nomor Whatsapp */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nomor Whatsapp
                </label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="08123456789"
                  value={formData.nomor_whatsapp}
                  onChange={(e) =>
                    setFormData({ ...formData, nomor_whatsapp: e.target.value })
                  }
                />
              </div>
            </div>

            {/* 18. Alamat KTP (Full Width) */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Alamat KTP
              </label>
              <textarea
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={3}
                placeholder="Alamat lengkap sesuai KTP"
                value={formData.alamat_ktp}
                onChange={(e) =>
                  setFormData({ ...formData, alamat_ktp: e.target.value })
                }
              />
            </div>

            {/* New Fields: Terhubung Aplikasi, Tagihan, Keterangan */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* 19. Terhubung Aplikasi */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Terhubung Aplikasi
                </label>
                <div className="flex items-center gap-3 mt-2">
                  <input
                    type="checkbox"
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    checked={formData.terhubung_aplikasi}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        terhubung_aplikasi: e.target.checked,
                      })
                    }
                  />
                  <span className="text-sm text-gray-600">
                    {formData.terhubung_aplikasi
                      ? "Terhubung"
                      : "Belum Terhubung"}
                  </span>
                </div>
              </div>

              {/* 20. Tagihan */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tagihan
                </label>
                <select
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={formData.tagihan}
                  onChange={(e) =>
                    setFormData({ ...formData, tagihan: e.target.value })
                  }
                >
                  <option value="">-- Pilih Status --</option>
                  <option value="Lunas">Lunas</option>
                  <option value="Belum Lunas">Belum Lunas</option>
                  <option value="Sebagian">Sebagian</option>
                </select>
              </div>
            </div>

            {/* 21. Keterangan (Full Width) */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Keterangan
              </label>
              <textarea
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={2}
                placeholder="Catatan atau keterangan tambahan"
                value={formData.keterangan}
                onChange={(e) =>
                  setFormData({ ...formData, keterangan: e.target.value })
                }
              />
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsAddModalOpen(false)}
              >
                Batal
              </Button>
              <Button type="submit" disabled={createMutation.isPending}>
                {createMutation.isPending ? "Menyimpan..." : "Simpan"}
              </Button>
            </div>
          </form>
        </Modal>

        {/* Delete Confirmation */}
        <ConfirmDialog
          isOpen={deleteId !== null}
          onClose={() => setDeleteId(null)}
          onConfirm={handleDelete}
          title="Hapus Warga"
          description="Apakah Anda yakin ingin menghapus data warga ini? Tindakan ini tidak dapat dibatalkan."
          isLoading={deleteMutation.isPending}
        />
      </div>
    </DashboardLayout>
  );
}
