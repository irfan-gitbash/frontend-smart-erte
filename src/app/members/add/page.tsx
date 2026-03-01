"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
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
import { useCreateMember } from "@/hooks/useMembers";
import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";

const memberSchema = z.object({
  nama_lengkap: z.string().min(3, "Nama minimal 3 karakter"),
  nik: z.string().min(16, "NIK harus 16 digit").max(16, "NIK harus 16 digit"),
  kk: z.string().max(16, "KK maksimal 16 digit").optional().or(z.literal("")),
  unit_tinggal: z.string().optional(),
  status_kepemilikan: z.enum(["pemilik", "penyewa"] as const, {
    message: "Pilih status kepemilikan",
  }),
  status_kependudukan: z.enum(["penduduk", "non_penduduk"] as const, {
    message: "Pilih status kependudukan",
  }),
  sebagai: z.string().optional(),
  tempat_lahir: z.string().optional(),
  tanggal_lahir: z.string().optional(),
  jenis_kelamin: z.enum(["L", "P"] as const, {
    message: "Pilih jenis kelamin",
  }),
  agama: z.string().optional(),
  status_perkawinan: z.string().optional(),
  status_dalam_warga: z.string().optional(),
  pekerjaan: z.string().optional(),
  nomor_whatsapp: z.string().optional(),
  alamat_ktp: z.string().optional(),
  terhubung_aplikasi: z.boolean().optional(),
  tagihan: z.string().optional(),
  keterangan: z.string().optional(),
});

type MemberFormData = z.infer<typeof memberSchema>;

export default function AddMemberPage() {
  const router = useRouter();
  const createMutation = useCreateMember();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<MemberFormData>({
    resolver: zodResolver(memberSchema),
    defaultValues: {
      jenis_kelamin: "L",
      status_kepemilikan: "pemilik",
      status_kependudukan: "penduduk",
      sebagai: "Warga",
      agama: "Islam",
      status_perkawinan: "Belum Kawin",
      status_dalam_warga: "Kepala Keluarga",
      terhubung_aplikasi: false,
      tagihan: "",
      keterangan: "",
    },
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

  const onSubmit = (data: MemberFormData) => {
    const formData = new FormData();
    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        if (key === "terhubung_aplikasi") {
          formData.append(key, value ? "1" : "0");
        } else {
          formData.append(key, String(value));
        }
      }
    });

    createMutation.mutate(formData, {
      onSuccess: () => {
        router.push("/members");
      },
    });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Link
            href="/members"
            className="p-2 text-gray-600 hover:text-primary hover:bg-gray-100 rounded-lg transition"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Tambah Warga</h1>
            <p className="text-gray-500">Daftarkan warga baru</p>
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
                    placeholder="Masukkan nama lengkap sesuai KTP"
                    error={errors.nama_lengkap?.message}
                    {...register("nama_lengkap")}
                  />

                  <div className="grid grid-cols-2 gap-4">
                    {/* 2. NIK */}
                    <Input
                      label="NIK *"
                      placeholder="Masukkan 16 digit NIK"
                      maxLength={16}
                      error={errors.nik?.message}
                      {...register("nik")}
                    />
                    {/* 3. Nomor KK */}
                    <Input
                      label="Nomor KK"
                      placeholder="Masukkan 16 digit Nomor KK"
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
                    <Input
                      label="Tempat Lahir"
                      placeholder="Kota lahir"
                      {...register("tempat_lahir")}
                    />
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
                    <Input
                      label="Pekerjaan"
                      placeholder="Pekerjaan"
                      {...register("pekerjaan")}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Kontak - Field 17 */}
              <Card>
                <CardHeader>
                  <CardTitle>Kontak</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* 17. Nomor Whatsapp */}
                  <Input
                    label="Nomor Whatsapp"
                    placeholder="08xxxxxxxxxx"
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
                    placeholder="Masukkan alamat lengkap sesuai KTP"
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
                    {...register("keterangan")}
                  />
                </CardContent>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Actions */}
              <Card>
                <CardContent className="pt-6">
                  <div className="space-y-3">
                    <Button
                      type="submit"
                      className="w-full"
                      leftIcon={<Save className="h-4 w-4" />}
                      isLoading={createMutation.isPending}
                    >
                      Simpan Data
                    </Button>
                    <Link href="/members" className="block">
                      <Button
                        variant="outline"
                        className="w-full"
                        type="button"
                      >
                        Batal
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
