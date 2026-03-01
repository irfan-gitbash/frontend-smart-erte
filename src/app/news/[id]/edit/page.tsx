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
import { useNewsDetail, useUpdateNews } from "@/hooks/useNews";
import { ArrowLeft, Save, Upload, X, Calendar, MapPin } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useState, useEffect } from "react";

const newsSchema = z.object({
  title: z.string().min(5, "Judul minimal 5 karakter"),
  excerpt: z.string().optional(),
  content: z.string().min(20, "Konten minimal 20 karakter"),
  type: z.enum(["news", "event", "announcement"]),
  status: z.enum(["draft", "published"]),
  is_pinned: z.boolean().optional(),
  event_date: z.string().optional(),
  event_location: z.string().optional(),
});

type NewsFormData = z.infer<typeof newsSchema>;

export default function EditNewsPage() {
  const params = useParams();
  const router = useRouter();
  const newsId = Number(params.id);
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const { data: news, isLoading } = useNewsDetail(String(newsId));
  const updateMutation = useUpdateNews();

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<NewsFormData>({
    resolver: zodResolver(newsSchema),
  });

  const watchType = watch("type");

  useEffect(() => {
    if (news) {
      reset({
        title: news.title,
        excerpt: news.excerpt || "",
        content: news.content,
        type: news.type,
        status:
          news.status === "archived"
            ? "draft"
            : (news.status as "draft" | "published"),
        is_pinned: news.is_pinned,
        event_date: news.event_date || "",
        event_location: news.event_location || "",
      });
      if (news.image) {
        setImagePreview(news.image);
      }
    }
  }, [news, reset]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImage(file);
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
      if (value !== undefined && value !== null && value !== "") {
        formData.append(key, String(value));
      }
    });

    if (image) {
      formData.append("image", image);
    }

    updateMutation.mutate(
      { id: newsId, data: formData },
      {
        onSuccess: () => {
          router.push("/news");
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

  if (!news) {
    return (
      <DashboardLayout>
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-gray-500">Berita tidak ditemukan</p>
            <Link href="/news">
              <Button variant="outline" className="mt-4">
                Kembali ke Daftar Berita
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
            href="/news"
            className="p-2 text-gray-600 hover:text-primary hover:bg-gray-100 rounded-lg transition"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Edit Berita</h1>
            <p className="text-gray-500">{news.title}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Form */}
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Konten Berita</CardTitle>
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
                    placeholder="Tulis konten berita..."
                    rows={10}
                    error={errors.content?.message}
                    {...register("content")}
                  />
                </CardContent>
              </Card>

              {/* Event Details */}
              {watchType === "event" && (
                <Card>
                  <CardHeader>
                    <CardTitle>Detail Kegiatan</CardTitle>
                  </CardHeader>
                  <CardContent className="grid grid-cols-2 gap-4">
                    <Input
                      label="Tanggal Kegiatan"
                      type="datetime-local"
                      leftIcon={<Calendar className="h-5 w-5" />}
                      error={errors.event_date?.message}
                      {...register("event_date")}
                    />
                    <Input
                      label="Lokasi Kegiatan"
                      placeholder="Contoh: Balai RT 05"
                      leftIcon={<MapPin className="h-5 w-5" />}
                      error={errors.event_location?.message}
                      {...register("event_location")}
                    />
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
                  <div className="relative">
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
                            setImage(null);
                            setImagePreview(null);
                          }}
                          className="absolute -top-2 -right-2 p-1 bg-danger text-white rounded-full"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ) : (
                      <label className="flex flex-col items-center justify-center h-48 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-primary transition">
                        <Upload className="h-8 w-8 text-gray-400 mb-2" />
                        <span className="text-sm text-gray-500">
                          Upload gambar
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleImageChange}
                        />
                      </label>
                    )}
                  </div>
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
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="is_pinned"
                      className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                      {...register("is_pinned")}
                    />
                    <label
                      htmlFor="is_pinned"
                      className="text-sm text-gray-700"
                    >
                      Sematkan di atas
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
                  <Link href="/news" className="block">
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
