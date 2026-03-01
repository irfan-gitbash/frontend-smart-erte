"use client";

import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { DashboardLayout } from "@/components/layout";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Button,
  Badge,
  ConfirmDialog,
} from "@/components/ui";
import { useMember, useDeleteMember } from "@/hooks/useMembers";
import {
  ArrowLeft,
  Edit,
  Trash2,
  Phone,
  Mail,
  MapPin,
  Calendar,
  User,
  Users,
  CreditCard,
  Home,
  Briefcase,
  Link as LinkIcon,
  Unlink,
  FileText,
} from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";

export default function MemberDetailPage() {
  const params = useParams();
  const router = useRouter();
  const memberId = Number(params.id);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [activeTab, setActiveTab] = useState<"akun" | "kependudukan">("akun");

  const { data: member, isLoading } = useMember(memberId);
  const deleteMutation = useDeleteMember();

  const handleDelete = () => {
    deleteMutation.mutate(memberId, {
      onSuccess: () => {
        toast.success("Warga berhasil dihapus");
        router.push("/members");
      },
    });
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/4" />
          <Card>
            <CardContent className="py-12">
              <div className="h-48 bg-gray-200 rounded" />
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    );
  }

  if (!member) {
    return (
      <DashboardLayout>
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-gray-500">Data warga tidak ditemukan</p>
            <Link href="/members">
              <Button variant="outline" className="mt-4">
                Kembali ke Daftar Warga
              </Button>
            </Link>
          </CardContent>
        </Card>
      </DashboardLayout>
    );
  }

  // Calculate age and category (also available from backend)
  const calculateAge = (dateString: string | undefined) => {
    if (!dateString) return null;
    const today = new Date();
    const birthDate = new Date(dateString);
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const getCategory = (age: number | null) => {
    if (age === null) return "-";
    if (age <= 5) return "Balita";
    if (age <= 12) return "Anak-anak";
    if (age <= 18) return "Remaja";
    if (age <= 60) return "Dewasa";
    return "Lansia";
  };

  const usia = member.usia ?? calculateAge(member.tanggal_lahir);
  const kategori = member.kategori ?? getCategory(usia);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              href="/members"
              className="p-2 text-gray-600 hover:text-primary hover:bg-gray-100 rounded-lg transition"
            >
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {member.nama_lengkap}
              </h1>
              <p className="text-gray-500">NIK: {member.nik}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link href={`/members/${memberId}/edit`}>
              <Button variant="outline" leftIcon={<Edit className="h-4 w-4" />}>
                Edit
              </Button>
            </Link>
            <Button
              variant="danger"
              leftIcon={<Trash2 className="h-4 w-4" />}
              onClick={() => setShowDeleteDialog(true)}
            >
              Hapus
            </Button>
          </div>
        </div>

        {/* Profile Card */}
        <Card>
          <CardContent className="py-6">
            <div className="flex flex-col md:flex-row items-start gap-6">
              {/* Info */}
              <div className="flex-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500">Sebagai</p>
                    <p className="font-medium">{member.sebagai || "Warga"}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Home className="h-4 w-4 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500">Unit Tinggal</p>
                    <p className="font-medium">{member.unit_tinggal || "-"}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500">Nomor Whatsapp</p>
                    <p className="font-medium">
                      {member.nomor_whatsapp || "-"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <CreditCard className="h-4 w-4 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500">Status Kepemilikan</p>
                    <Badge
                      variant={
                        member.status_kepemilikan === "pemilik"
                          ? "success"
                          : "warning"
                      }
                    >
                      {member.status_kepemilikan === "pemilik"
                        ? "Pemilik"
                        : "Penyewa"}
                    </Badge>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500">Status Kependudukan</p>
                    <Badge
                      variant={
                        member.status_kependudukan === "penduduk"
                          ? "success"
                          : "info"
                      }
                    >
                      {member.status_kependudukan === "penduduk"
                        ? "Penduduk"
                        : "Non Penduduk"}
                    </Badge>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div
                    className={`w-3 h-3 rounded-full ${
                      member.is_active ? "bg-green-500" : "bg-red-500"
                    }`}
                  />
                  <div>
                    <p className="text-xs text-gray-500">Status</p>
                    <p className="font-medium">
                      {member.is_active ? "Aktif" : "Non Aktif"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {member.terhubung_aplikasi ? (
                    <LinkIcon className="h-4 w-4 text-blue-500" />
                  ) : (
                    <Unlink className="h-4 w-4 text-gray-400" />
                  )}
                  <div>
                    <p className="text-xs text-gray-500">Terhubung Aplikasi</p>
                    <p className="font-medium">
                      {member.terhubung_aplikasi
                        ? "Terhubung"
                        : "Belum Terhubung"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <CreditCard className="h-4 w-4 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500">Tagihan</p>
                    <Badge
                      variant={
                        member.tagihan === "Lunas"
                          ? "success"
                          : member.tagihan === "Belum Lunas"
                            ? "danger"
                            : member.tagihan === "Sebagian"
                              ? "warning"
                              : "info"
                      }
                    >
                      {member.tagihan || "-"}
                    </Badge>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tabs */}
        <div className="border-b border-gray-200">
          <nav className="flex -mb-px">
            <button
              onClick={() => setActiveTab("akun")}
              className={`px-6 py-3 text-sm font-medium border-b-2 transition ${
                activeTab === "akun"
                  ? "border-primary text-primary"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              Data Akun
            </button>
            <button
              onClick={() => setActiveTab("kependudukan")}
              className={`px-6 py-3 text-sm font-medium border-b-2 transition ${
                activeTab === "kependudukan"
                  ? "border-primary text-primary"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              Data Kependudukan
            </button>
          </nav>
        </div>

        {/* Tab Content */}
        {activeTab === "akun" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Data Identitas */}
            <Card>
              <CardHeader>
                <CardTitle>Data Identitas</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <InfoRow label="Nama Lengkap" value={member.nama_lengkap} />
                <InfoRow label="NIK" value={member.nik} />
                <InfoRow label="Nomor KK" value={member.kk || "-"} />
                <InfoRow label="Sebagai" value={member.sebagai || "Warga"} />
              </CardContent>
            </Card>

            {/* Data Tempat Tinggal */}
            <Card>
              <CardHeader>
                <CardTitle>Data Tempat Tinggal</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <InfoRow
                  label="Unit Tinggal"
                  value={member.unit_tinggal || "-"}
                />
                <InfoRow
                  label="Status Kepemilikan"
                  value={
                    member.status_kepemilikan === "pemilik"
                      ? "Pemilik"
                      : "Penyewa"
                  }
                />
                <InfoRow
                  label="Status Kependudukan"
                  value={
                    member.status_kependudukan === "penduduk"
                      ? "Penduduk"
                      : "Non Penduduk"
                  }
                />
              </CardContent>
            </Card>

            {/* Kontak */}
            <Card>
              <CardHeader>
                <CardTitle>Kontak</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <InfoRow
                  label="Nomor Whatsapp"
                  value={member.nomor_whatsapp || "-"}
                />
                <InfoRow label="Alamat KTP" value={member.alamat_ktp || "-"} />
              </CardContent>
            </Card>

            {/* Data Tambahan */}
            <Card>
              <CardHeader>
                <CardTitle>Data Tambahan</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <InfoRow
                  label="Terhubung Aplikasi"
                  value={
                    member.terhubung_aplikasi ? "Terhubung" : "Belum Terhubung"
                  }
                />
                <InfoRow label="Tagihan" value={member.tagihan || "-"} />
                <InfoRow label="Keterangan" value={member.keterangan || "-"} />
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === "kependudukan" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Data Pribadi */}
            <Card>
              <CardHeader>
                <CardTitle>Data Pribadi</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <InfoRow
                  label="Jenis Kelamin"
                  value={
                    member.jenis_kelamin === "L" ? "Laki-laki" : "Perempuan"
                  }
                />
                <InfoRow
                  label="Tempat Lahir"
                  value={member.tempat_lahir || "-"}
                />
                <InfoRow
                  label="Tanggal Lahir"
                  value={
                    member.tanggal_lahir
                      ? new Date(member.tanggal_lahir).toLocaleDateString(
                          "id-ID",
                          {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          },
                        )
                      : "-"
                  }
                />
                <InfoRow
                  label="Usia"
                  value={usia !== null ? `${usia} tahun` : "-"}
                />
                <InfoRow label="Kategori" value={kategori} />
                <InfoRow label="Agama" value={member.agama || "-"} />
              </CardContent>
            </Card>

            {/* Status Keluarga & Pekerjaan */}
            <Card>
              <CardHeader>
                <CardTitle>Status & Pekerjaan</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <InfoRow
                  label="Status Perkawinan"
                  value={member.status_perkawinan || "-"}
                />
                <InfoRow
                  label="Status dalam Warga"
                  value={member.status_dalam_warga || "-"}
                />
                <InfoRow label="Pekerjaan" value={member.pekerjaan || "-"} />
              </CardContent>
            </Card>

            {/* Anggota Keluarga */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>
                  Anggota Keluarga (
                  {member.familyMembers?.length ||
                    member.family_members?.length ||
                    0}
                  )
                </CardTitle>
              </CardHeader>
              <CardContent>
                {(member.familyMembers || member.family_members || []).length >
                0 ? (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                            Nama
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                            Hubungan
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                            Jenis Kelamin
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                            NIK
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {(
                          member.familyMembers ||
                          member.family_members ||
                          []
                        ).map((fm: any, i: number) => (
                          <tr key={fm.id || i}>
                            <td className="px-4 py-3 text-sm">
                              {fm.nama_lengkap}
                            </td>
                            <td className="px-4 py-3 text-sm capitalize">
                              {fm.hubungan}
                            </td>
                            <td className="px-4 py-3 text-sm">
                              {fm.jenis_kelamin === "L"
                                ? "Laki-laki"
                                : "Perempuan"}
                            </td>
                            <td className="px-4 py-3 text-sm font-mono">
                              {fm.nik || "-"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-4">
                    Belum ada data anggota keluarga
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* Delete Dialog */}
        <ConfirmDialog
          isOpen={showDeleteDialog}
          onClose={() => setShowDeleteDialog(false)}
          onConfirm={handleDelete}
          title="Hapus Warga"
          description={`Apakah Anda yakin ingin menghapus ${member.nama_lengkap}? Tindakan ini tidak dapat dibatalkan.`}
          isLoading={deleteMutation.isPending}
        />
      </div>
    </DashboardLayout>
  );
}

// Helper component for detail info rows
function InfoRow({
  label,
  value,
}: {
  label: string;
  value: string | number | null;
}) {
  return (
    <div className="flex items-start justify-between py-2 border-b border-gray-50 last:border-0">
      <span className="text-sm text-gray-500">{label}</span>
      <span className="text-sm font-medium text-gray-900 text-right max-w-[60%]">
        {value || "-"}
      </span>
    </div>
  );
}
