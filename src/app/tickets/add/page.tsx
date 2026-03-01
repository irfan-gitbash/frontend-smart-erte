"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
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
import { useCreateTicket, useTicketCategories } from "@/hooks/useTickets";
import { ArrowLeft, Send, Upload } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useState } from "react";

const ticketSchema = z.object({
  category: z.string().min(1, "Pilih kategori"),
  subject: z.string().min(5, "Subjek minimal 5 karakter"),
  description: z.string().min(20, "Deskripsi minimal 20 karakter"),
  priority: z.enum(["low", "medium", "high", "urgent"]),
});

type TicketFormData = z.infer<typeof ticketSchema>;

export default function AddTicketPage() {
  const router = useRouter();
  const [attachments, setAttachments] = useState<File[]>([]);

  const { data: categories } = useTicketCategories();
  const createMutation = useCreateTicket();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<TicketFormData>({
    resolver: zodResolver(ticketSchema),
    defaultValues: {
      priority: "medium",
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      setAttachments([...attachments, ...Array.from(files)]);
    }
  };

  const removeAttachment = (index: number) => {
    setAttachments(attachments.filter((_, i) => i !== index));
  };

  const onSubmit = (data: TicketFormData) => {
    const formData = new FormData();
    Object.entries(data).forEach(([key, value]) => {
      formData.append(key, value);
    });

    attachments.forEach((file, index) => {
      formData.append(`attachments[${index}]`, file);
    });

    createMutation.mutate(formData, {
      onSuccess: () => {
        router.push("/tickets");
      },
    });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Link
            href="/tickets"
            className="p-2 text-gray-600 hover:text-primary hover:bg-gray-100 rounded-lg transition"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Buat Laporan</h1>
            <p className="text-gray-500">
              Sampaikan laporan atau pengaduan Anda
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Form */}
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>Detail Laporan</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Select
                    label="Kategori"
                    options={
                      categories?.map((cat) => ({
                        value: cat,
                        label: cat,
                      })) || [
                        { value: "Keamanan", label: "Keamanan" },
                        { value: "Kebersihan", label: "Kebersihan" },
                        { value: "Infrastruktur", label: "Infrastruktur" },
                        { value: "Keuangan", label: "Keuangan" },
                        { value: "Kegiatan", label: "Kegiatan" },
                        { value: "Lainnya", label: "Lainnya" },
                      ]
                    }
                    placeholder="Pilih kategori"
                    error={errors.category?.message}
                    {...register("category")}
                  />

                  <Input
                    label="Subjek"
                    placeholder="Ringkasan singkat laporan"
                    error={errors.subject?.message}
                    {...register("subject")}
                  />

                  <Textarea
                    label="Deskripsi"
                    placeholder="Jelaskan detail laporan Anda..."
                    rows={6}
                    error={errors.description?.message}
                    {...register("description")}
                  />

                  {/* Attachments */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Lampiran (Opsional)
                    </label>
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
                      <div className="text-center">
                        <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                        <p className="text-sm text-gray-500 mb-2">
                          Upload foto atau dokumen pendukung
                        </p>
                        <input
                          type="file"
                          accept="image/*,.pdf,.doc,.docx"
                          multiple
                          className="hidden"
                          id="attachments"
                          onChange={handleFileChange}
                        />
                        <label htmlFor="attachments">
                          <Button variant="outline" size="sm" type="button">
                            Pilih File
                          </Button>
                        </label>
                      </div>

                      {attachments.length > 0 && (
                        <div className="mt-4 space-y-2">
                          {attachments.map((file, index) => (
                            <div
                              key={index}
                              className="flex items-center justify-between py-2 px-3 bg-gray-50 rounded-lg"
                            >
                              <span className="text-sm truncate">
                                {file.name}
                              </span>
                              <button
                                type="button"
                                onClick={() => removeAttachment(index)}
                                className="text-danger hover:text-red-700"
                              >
                                ×
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Prioritas</CardTitle>
                </CardHeader>
                <CardContent>
                  <Select
                    options={[
                      { value: "low", label: "Rendah" },
                      { value: "medium", label: "Sedang" },
                      { value: "high", label: "Tinggi" },
                      { value: "urgent", label: "Mendesak" },
                    ]}
                    {...register("priority")}
                  />
                  <p className="text-xs text-gray-500 mt-2">
                    Pilih prioritas sesuai tingkat urgensi laporan Anda.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="space-y-3">
                    <Button
                      type="submit"
                      className="w-full"
                      leftIcon={<Send className="h-4 w-4" />}
                      isLoading={createMutation.isPending}
                    >
                      Kirim Laporan
                    </Button>
                    <Link href="/tickets" className="block">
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

              <Card>
                <CardContent className="pt-6">
                  <h4 className="font-medium text-gray-900 mb-2">Informasi</h4>
                  <ul className="text-sm text-gray-500 space-y-2">
                    <li>• Laporan akan diproses dalam 1x24 jam</li>
                    <li>• Sertakan foto/bukti untuk mempercepat penanganan</li>
                    <li>• Anda akan mendapat notifikasi setiap ada update</li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
