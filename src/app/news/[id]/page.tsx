"use client";

import { useParams, useRouter } from "next/navigation";
import { storageUrl } from "@/lib/api";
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
import {
  useNewsDetail,
  useDeleteNews,
  usePublishNews,
  useArchiveNews,
} from "@/hooks/useNews";
import {
  ArrowLeft,
  Calendar,
  Eye,
  MapPin,
  Share2,
  Edit,
  Trash2,
  Send,
  Ban,
  Image as ImageIcon,
  FileText,
  Tag,
  Info,
} from "lucide-react";
import Link from "next/link";
import { formatDate, formatDateTime, NEWS_TYPE_LABELS } from "@/lib/utils";
import { useState } from "react";

export default function NewsDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const { data: news, isLoading } = useNewsDetail(id);
  const deleteMutation = useDeleteNews();
  const publishMutation = usePublishNews();
  const archiveMutation = useArchiveNews();

  const handleDelete = () => {
    if (news) {
      deleteMutation.mutate(news.id, {
        onSuccess: () => {
          setShowDeleteConfirm(false);
          router.push("/news");
        },
      });
    }
  };

  const handlePublish = () => {
    if (news) {
      publishMutation.mutate(news.id);
    }
  };

  const handleArchive = () => {
    if (news) {
      archiveMutation.mutate(news.id);
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/4" />
          <div className="h-64 bg-gray-200 rounded-lg" />
          <div className="space-y-4">
            <div className="h-6 bg-gray-200 rounded w-3/4" />
            <div className="h-4 bg-gray-200 rounded w-full" />
            <div className="h-4 bg-gray-200 rounded w-full" />
            <div className="h-4 bg-gray-200 rounded w-2/3" />
          </div>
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
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <Link
              href="/news"
              className="p-2 text-gray-600 hover:text-primary hover:bg-gray-100 rounded-lg transition"
            >
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Detail Berita
              </h1>
              <p className="text-gray-500 text-sm">
                Informasi lengkap berita/kegiatan
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {news.status === "published" ? (
              <Button
                variant="outline"
                size="sm"
                leftIcon={<Ban className="h-4 w-4" />}
                onClick={handleArchive}
                isLoading={archiveMutation.isPending}
              >
                Non Aktifkan
              </Button>
            ) : (
              <Button
                variant="outline"
                size="sm"
                leftIcon={<Send className="h-4 w-4" />}
                onClick={handlePublish}
                isLoading={publishMutation.isPending}
              >
                Publish
              </Button>
            )}
            <Link href={`/news/${news.id}/edit`}>
              <Button
                variant="outline"
                size="sm"
                leftIcon={<Edit className="h-4 w-4" />}
              >
                Edit
              </Button>
            </Link>
            <Button
              variant="danger"
              size="sm"
              leftIcon={<Trash2 className="h-4 w-4" />}
              onClick={() => setShowDeleteConfirm(true)}
            >
              Hapus
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Gambar */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ImageIcon className="h-5 w-5" />
                  Gambar
                </CardTitle>
              </CardHeader>
              <CardContent>
                {news.image ? (
                  <img
                    src={storageUrl(news.image) || ""}
                    alt={news.title}
                    className="w-full h-72 object-cover rounded-lg"
                  />
                ) : (
                  <div className="w-full h-48 bg-gray-100 rounded-lg flex items-center justify-center">
                    <div className="text-center text-gray-400">
                      <ImageIcon className="h-12 w-12 mx-auto mb-2" />
                      <p className="text-sm">Tidak ada gambar</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Ringkasan */}
            {news.excerpt && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Info className="h-5 w-5" />
                    Ringkasan
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-700 italic bg-gray-50 p-4 rounded-lg border-l-4 border-primary">
                    {news.excerpt}
                  </p>
                </CardContent>
              </Card>
            )}

            {/* Konten */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Konten
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="prose max-w-none">
                  {news.content.split("\n").map((paragraph, index) => (
                    <p key={index} className="text-gray-700 mb-4">
                      {paragraph}
                    </p>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Event Details */}
            {news.type === "event" &&
              (news.event_date || news.event_location) && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Calendar className="h-5 w-5" />
                      Detail Kegiatan
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {news.event_date && (
                        <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                          <Calendar className="h-5 w-5 text-primary" />
                          <div>
                            <p className="text-xs text-gray-500">
                              Tanggal Kegiatan
                            </p>
                            <p className="font-medium text-gray-900">
                              {formatDate(news.event_date, {
                                weekday: "long",
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </p>
                          </div>
                        </div>
                      )}
                      {news.event_location && (
                        <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                          <MapPin className="h-5 w-5 text-primary" />
                          <div>
                            <p className="text-xs text-gray-500">Lokasi</p>
                            <p className="font-medium text-gray-900">
                              {news.event_location}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}
          </div>

          {/* Sidebar Info */}
          <div className="space-y-6">
            {/* Info Berita */}
            <Card>
              <CardHeader>
                <CardTitle>Informasi</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Judul */}
                <div>
                  <p className="text-xs text-gray-500 mb-1">Judul</p>
                  <p className="font-medium text-gray-900">{news.title}</p>
                </div>

                {/* Tipe */}
                <div>
                  <p className="text-xs text-gray-500 mb-1">Tipe</p>
                  <Badge
                    variant={
                      news.type === "news"
                        ? "primary"
                        : news.type === "event"
                          ? "info"
                          : "warning"
                    }
                  >
                    {news.type === "news"
                      ? "Berita"
                      : news.type === "event"
                        ? "Kegiatan"
                        : "Pengumuman"}
                  </Badge>
                </div>

                {/* Status */}
                <div>
                  <p className="text-xs text-gray-500 mb-1">Status</p>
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
                </div>

                {/* Dibaca */}
                <div>
                  <p className="text-xs text-gray-500 mb-1">Dibaca</p>
                  <div className="flex items-center gap-1 text-gray-700">
                    <Eye className="h-4 w-4" />
                    <span>{news.views}x</span>
                  </div>
                </div>

                {/* Tanggal Publish */}
                <div>
                  <p className="text-xs text-gray-500 mb-1">Tanggal Publish</p>
                  <p className="text-gray-700">
                    {news.published_at
                      ? formatDateTime(news.published_at)
                      : "-"}
                  </p>
                </div>

                {/* Tanggal dibuat */}
                <div>
                  <p className="text-xs text-gray-500 mb-1">Tanggal Dibuat</p>
                  <p className="text-gray-700">
                    {formatDateTime(news.created_at)}
                  </p>
                </div>

                {/* Pinned */}
                {news.is_pinned && (
                  <div>
                    <Badge variant="danger">Disematkan</Badge>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardContent className="pt-6 space-y-3">
                <Link href={`/news/${news.id}/edit`} className="block">
                  <Button
                    className="w-full"
                    leftIcon={<Edit className="h-4 w-4" />}
                  >
                    Edit Berita
                  </Button>
                </Link>
                <Link href="/news" className="block">
                  <Button variant="outline" className="w-full" type="button">
                    Kembali ke Daftar
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Delete Confirmation */}
        <ConfirmDialog
          isOpen={showDeleteConfirm}
          onClose={() => setShowDeleteConfirm(false)}
          onConfirm={handleDelete}
          title="Hapus Berita"
          description={`Apakah Anda yakin ingin menghapus berita "${news.title}"? Tindakan ini tidak dapat dibatalkan.`}
          isLoading={deleteMutation.isPending}
        />
      </div>
    </DashboardLayout>
  );
}
