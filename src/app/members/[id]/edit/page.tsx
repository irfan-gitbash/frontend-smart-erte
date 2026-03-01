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
  Input,
  Select,
  Textarea,
} from "@/components/ui";
import { useMember, useUpdateMember } from "@/hooks/useMembers";
import { ArrowLeft, Save } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useEffect } from "react";
import toast from "react-hot-toast";

const memberSchema = z.object({
  nama_lengkap: z.string().min(3, "Nama minimal 3 karakter"),
  nik: z.string().min(16, "NIK harus 16 digit").max(16, "NIK harus 16 digit"),
  kk: z.string().max(16, "KK maksimal 16 digit").optional().or(z.literal("")),
  unit_tinggal: z.string().optional(),
  status_kepemilikan: z.enum(["pemilik", "penyewa"]),
  status_kependudukan: z.enum(["penduduk", "non_penduduk"]),
  sebagai: z.string().optional(),
  tempat_lahir: z.string().optional(),
  tanggal_lahir: z.string().optional(),
  jenis_kelamin: z.enum(["L", "P"]),
  agama: z.string().optional(),
  status_perkawinan: z.string().optional(),
  status_dalam_warga: z.string().optional(),
  pekerjaan: z.string().optional(),
  nomor_whatsapp: z.string().optional(),
  alamat_ktp: z.string().optional(),
  terhubung_aplikasi: z.boolean().optional(),
  tagihan: z.string().optional(),
  keterangan: z.string().optional(),
  is_active: z.boolean().optional(),
});

type MemberFormData = z.infer<typeof memberSchema>;

export default function EditMemberPage() {
  const params = useParams();
  const router = useRouter();
  const memberId = Number(params.id);
  const { data: member, isLoading } = useMember(memberId);
  const updateMutation = useUpdateMember();

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<MemberFormData>({
    resolver: zodResolver(memberSchema),
  });

  const tanggalLahir = watch("tanggal_lahir");

  // Calculate age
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

  const age = calculateAge(tanggalLahir);
  const category = getCategory(age);

  useEffect(() => {
    if (member) {
      reset({
        nama_lengkap: member.nama_lengkap,
        nik: member.nik,
        kk: member.kk || "",
        unit_tinggal: member.unit_tinggal || "",
        status_kepemilikan: member.status_kepemilikan,
        status_kependudukan: member.status_kependudukan,
        sebagai: member.sebagai || "",
        tempat_lahir: member.tempat_lahir || "",
        tanggal_lahir: member.tanggal_lahir || "",
        jenis_kelamin: member.jenis_kelamin,
        agama: member.agama || "",
        status_perkawinan: member.status_perkawinan || "",
        status_dalam_warga: member.status_dalam_warga || "",
        pekerjaan: member.pekerjaan || "",
        nomor_whatsapp: member.nomor_whatsapp || "",
        alamat_ktp: member.alamat_ktp || "",
        terhubung_aplikasi: member.terhubung_aplikasi || false,
        tagihan: member.tagihan || "",
        keterangan: member.keterangan || "",
        is_active: member.is_active,
      });
    }
  }, [member, reset]);

  const onSubmit = (data: MemberFormData) => {
    const formData = new FormData();
    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        if (key === "terhubung_aplikasi" || key === "is_active") {
          formData.append(key, value ? "1" : "0");
        } else {
          formData.append(key, String(value));
        }
      }
    });

    updateMutation.mutate(
      { id: memberId, data: formData },
      {
        onSuccess: () => {
          toast.success("Data warga berhasil diperbarui");
          router.push(`/members/${memberId}`);
        },
        onError: (error: any) => {
          const errorMessage =
            error.response?.data?.message || "Gagal memperbarui data";
          toast.error(errorMessage);
        },
      },
    );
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

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Link
            href={`/members/${memberId}`}
            className="p-2 text-gray-600 hover:text-primary hover:bg-gray-100 rounded-lg transition"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Edit Warga</h1>
            <p className="text-gray-500">{member.nama_lengkap}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Form */}
            <div className="lg:col-span-2 space-y-6">
              {/* Data Identitas - Fields 1, 2, 3, 7, 12 */}
              <Card>
                <CardHeader>
                  <CardTitle>Data Identitas</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* 1. Nama Lengkap */}
                  <Input
                    label="Nama Lengkap *"
                    error={errors.nama_lengkap?.message}
                    {...register("nama_lengkap")}
                  />
                  <div className="grid grid-cols-2 gap-4">
                    {/* 2. NIK */}
                    <Input
                      label="NIK *"
                      maxLength={16}
                      error={errors.nik?.message}
                      {...register("nik")}
                    />
                    {/* 3. Nomor KK */}
                    <Input
                      label="Nomor KK"
                      maxLength={16}
                      error={errors.kk?.message}
                      {...register("kk")}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    {/* 12. Jenis Kelamin */}
                    <Select
                      label="Jenis Kelamin *"
                      options={[
                        { value: "L", label: "Laki-laki" },
                        { value: "P", label: "Perempuan" },
                      ]}
                      error={errors.jenis_kelamin?.message}
                      {...register("jenis_kelamin")}
                    />
                    {/* 7. Sebagai */}
                    <Select
                      label="Sebagai"
                      options={[
                        { value: "Warga", label: "Warga" },
                        { value: "Ketua RT", label: "Ketua RT" },
                        { value: "Sekretaris", label: "Sekretaris" },
                        { value: "Bendahara", label: "Bendahara" },
                      ]}
                      {...register("sebagai")}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Data Pribadi - Fields 8, 9, 10, 11, 13, 14, 15, 16 */}
              <Card>
                <CardHeader>
                  <CardTitle>Data Pribadi</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    {/* 8. Tempat Lahir */}
                    <Input label="Tempat Lahir" {...register("tempat_lahir")} />
                    {/* 9. Tanggal Lahir */}
                    <Input
                      label="Tanggal Lahir"
                      type="date"
                      {...register("tanggal_lahir")}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    {/* 10. Usia (Read Only) */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Usia
                      </label>
                      <input
                        type="text"
                        readOnly
                        className="w-full px-3 py-2 border border-gray-200 bg-gray-50 rounded-lg text-gray-500 cursor-not-allowed"
                        value={age !== null ? `${age} tahun` : "-"}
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
                        className="w-full px-3 py-2 border border-gray-200 bg-gray-50 rounded-lg text-gray-500 cursor-not-allowed"
                        value={category}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    {/* 13. Agama */}
                    <Select
                      label="Agama"
                      options={[
                        { value: "Islam", label: "Islam" },
                        { value: "Kristen", label: "Kristen" },
                        { value: "Katolik", label: "Katolik" },
                        { value: "Hindu", label: "Hindu" },
                        { value: "Buddha", label: "Buddha" },
                        { value: "Konghucu", label: "Konghucu" },
                      ]}
                      {...register("agama")}
                    />
                    {/* 14. Status Perkawinan */}
                    <Select
                      label="Status Perkawinan"
                      options={[
                        { value: "Belum Kawin", label: "Belum Kawin" },
                        { value: "Kawin", label: "Kawin" },
                        { value: "Cerai Hidup", label: "Cerai Hidup" },
                        { value: "Cerai Mati", label: "Cerai Mati" },
                      ]}
                      {...register("status_perkawinan")}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    {/* 15. Status dalam Warga */}
                    <Select
                      label="Status dalam Warga"
                      options={[
                        { value: "Kepala Keluarga", label: "Kepala Keluarga" },
                        { value: "Istri", label: "Istri" },
                        { value: "Anak", label: "Anak" },
                        { value: "Famili Lain", label: "Famili Lain" },
                      ]}
                      {...register("status_dalam_warga")}
                    />
                    {/* 16. Pekerjaan */}
                    <Input label="Pekerjaan" {...register("pekerjaan")} />
                  </div>
                </CardContent>
              </Card>

              {/* Kontak - Fields 17, 18 */}
              <Card>
                <CardHeader>
                  <CardTitle>Kontak</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* 17. Nomor Whatsapp */}
                  <Input
                    label="Nomor Whatsapp"
                    {...register("nomor_whatsapp")}
                  />
                </CardContent>
              </Card>

              {/* Alamat & Tempat Tinggal - Fields 4, 5, 6, 18 */}
              <Card>
                <CardHeader>
                  <CardTitle>Alamat & Tempat Tinggal</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* 18. Alamat KTP */}
                  <Textarea
                    label="Alamat KTP"
                    rows={3}
                    {...register("alamat_ktp")}
                  />

                  <div className="grid grid-cols-2 gap-4">
                    {/* 4. Unit Tinggal */}
                    <Input
                      label="Unit Tinggal"
                      placeholder="Cth. Blok A No. 1"
                      {...register("unit_tinggal")}
                    />
                    {/* 5. Status Kepemilikan */}
                    <Select
                      label="Status Kepemilikan *"
                      options={[
                        { value: "pemilik", label: "Pemilik" },
                        { value: "penyewa", label: "Penyewa" },
                      ]}
                      error={errors.status_kepemilikan?.message}
                      {...register("status_kepemilikan")}
                    />
                  </div>

                  {/* 6. Status Kependudukan */}
                  <Select
                    label="Status Kependudukan *"
                    options={[
                      { value: "penduduk", label: "Penduduk" },
                      { value: "non_penduduk", label: "Non Penduduk" },
                    ]}
                    error={errors.status_kependudukan?.message}
                    {...register("status_kependudukan")}
                  />
                </CardContent>
              </Card>

              {/* Data Tambahan - Fields 19, 20, 21 */}
              <Card>
                <CardHeader>
                  <CardTitle>Data Tambahan</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    {/* 19. Terhubung Aplikasi */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Terhubung Aplikasi
                      </label>
                      <div className="flex items-center gap-3 mt-2">
                        <input
                          type="checkbox"
                          className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                          {...register("terhubung_aplikasi")}
                        />
                        <span className="text-sm text-gray-600">
                          Terhubung ke aplikasi
                        </span>
                      </div>
                    </div>
                    {/* 20. Tagihan */}
                    <Select
                      label="Tagihan"
                      options={[
                        { value: "", label: "-- Pilih Status --" },
                        { value: "Lunas", label: "Lunas" },
                        { value: "Belum Lunas", label: "Belum Lunas" },
                        { value: "Sebagian", label: "Sebagian" },
                      ]}
                      {...register("tagihan")}
                    />
                  </div>
                  {/* 21. Keterangan */}
                  <Textarea
                    label="Keterangan"
                    placeholder="Catatan atau keterangan tambahan"
                    rows={3}
                    {...register("keterangan")}
                  />
                </CardContent>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Status */}
              <Card>
                <CardHeader>
                  <CardTitle>Status Warga</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      id="is_active"
                      className="w-4 h-4 text-primary border-gray-300 rounded focus:ring-primary"
                      {...register("is_active")}
                    />
                    <label
                      htmlFor="is_active"
                      className="text-sm font-medium text-gray-700"
                    >
                      Warga Aktif
                    </label>
                  </div>
                </CardContent>
              </Card>

              {/* Actions */}
              <Card>
                <CardContent className="pt-6 space-y-3">
                  <Button
                    type="submit"
                    className="w-full"
                    leftIcon={<Save className="h-4 w-4" />}
                    isLoading={updateMutation.isPending}
                  >
                    Simpan Perubahan
                  </Button>
                  <Link href={`/members/${memberId}`} className="block">
                    <Button variant="outline" className="w-full" type="button">
                      Batal
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </div>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
