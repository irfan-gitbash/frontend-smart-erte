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
import { useCreateNews } from "@/hooks/useNews";
import { ArrowLeft, Save, Upload, Image } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

const newsSchema = z.object({
  title: z.string().min(5, "Judul minimal 5 karakter"),
  excerpt: z.string().optional(),
  content: z.string().min(20, "Konten minimal 20 karakter"),
  type: z.enum(["news", "event", "announcement"], {
    message: "Pilih tipe",
  }),
  status: z.enum(["draft", "published"]),
  is_pinned: z.boolean().optional(),
  event_date: z.string().optional(),
  event_location: z.string().optional(),
});

type NewsFormData = z.infer<typeof newsSchema>;

export default function AddNewsPage() {
  const router = useRouter();
  const createMutation = useCreateNews();
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<NewsFormData>({
    resolver: zodResolver(newsSchema),
    defaultValues: {
      status: "draft",
      is_pinned: false,
    },
  });

  const newsType = watch("type");

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const onSubmit = (data: NewsFormData) => {
    const formData = new FormData();
    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        formData.append(key, String(value));
      }
    });

    if (imageFile) {
      formData.append("image", imageFile);
    }

    createMutation.mutate(formData, {
      onSuccess: () => {
        router.push("/news");
      },
    });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Link
            href="/news"
            className="p-2 text-gray-600 hover:text-primary hover:bg-gray-100 rounded-lg transition"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Buat Berita</h1>
            <p className="text-gray-500">Tambahkan berita atau kegiatan baru</p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Form */}
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Konten</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Input
                    label="Judul"
                    placeholder="Masukkan judul berita"
                    error={errors.title?.message}
                    {...register("title")}
                  />

                  <Textarea
                    label="Ringkasan"
                    placeholder="Ringkasan singkat berita (opsional)"
                    rows={2}
                    {...register("excerpt")}
                  />

                  <Textarea
                    label="Konten"
                    placeholder="Tulis konten berita di sini..."
                    rows={10}
                    error={errors.content?.message}
                    {...register("content")}
                  />
                </CardContent>
              </Card>

              {/* Event Details */}
              {newsType === "event" && (
                <Card>
                  <CardHeader>
                    <CardTitle>Detail Kegiatan</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <Input
                        label="Tanggal Kegiatan"
                        type="datetime-local"
                        {...register("event_date")}
                      />
                      <Input
                        label="Lokasi Kegiatan"
                        placeholder="Masukkan lokasi"
                        {...register("event_location")}
                      />
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Image */}
              <Card>
                <CardHeader>
                  <CardTitle>Gambar</CardTitle>
                </CardHeader>
                <CardContent>
                  {imagePreview ? (
                    <div className="relative">
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="w-full h-48 object-cover rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setImagePreview(null);
                          setImageFile(null);
                        }}
                        className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
                      >
                        ×
                      </button>
                    </div>
                  ) : (
                    <label className="block border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer hover:border-primary transition">
                      <Image className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                      <p className="text-sm text-gray-500 mb-2">
                        Upload gambar
                      </p>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleImageChange}
                      />
                      <span className="text-sm text-primary">Pilih File</span>
                    </label>
                  )}
                </CardContent>
              </Card>

              {/* Settings */}
              <Card>
                <CardHeader>
                  <CardTitle>Pengaturan</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Select
                    label="Tipe"
                    options={[
                      { value: "news", label: "Berita" },
                      { value: "event", label: "Kegiatan" },
                      { value: "announcement", label: "Pengumuman" },
                    ]}
                    placeholder="Pilih tipe"
                    error={errors.type?.message}
                    {...register("type")}
                  />

                  <Select
                    label="Status"
                    options={[
                      { value: "draft", label: "Draft" },
                      { value: "published", label: "Publikasikan" },
                    ]}
                    {...register("status")}
                  />

                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      className="h-4 w-4 text-primary border-gray-300 rounded focus:ring-primary"
                      {...register("is_pinned")}
                    />
                    <span className="text-sm text-gray-700">
                      Sematkan di atas
                    </span>
                  </label>
                </CardContent>
              </Card>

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
                      Simpan
                    </Button>
                    <Link href="/news" className="block">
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
