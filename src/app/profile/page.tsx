"use client";

import { DashboardLayout } from "@/components/layout";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Button,
  Avatar,
  Input,
} from "@/components/ui";
import { useAuth } from "@/hooks/useAuth";
import { useAuthStore } from "@/lib/store";
import { storageUrl } from "@/lib/api";
import {
  Save,
  Upload,
  User,
  Mail,
  Phone,
  Lock,
  Trash2,
  Camera,
  X,
} from "lucide-react";
import { useState, useRef, useCallback, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { authApi } from "@/lib/api";
import toast from "react-hot-toast";

const profileSchema = z.object({
  name: z.string().min(3, "Nama minimal 3 karakter"),
  email: z.string().email("Email tidak valid"),
  phone: z.string().optional(),
});

const passwordSchema = z
  .object({
    current_password: z.string().min(6, "Password minimal 6 karakter"),
    password: z.string().min(6, "Password minimal 6 karakter"),
    password_confirmation: z.string(),
  })
  .refine((data) => data.password === data.password_confirmation, {
    message: "Konfirmasi password tidak sama",
    path: ["password_confirmation"],
  });

type ProfileFormData = z.infer<typeof profileSchema>;
type PasswordFormData = z.infer<typeof passwordSchema>;

export default function ProfilePage() {
  const { user } = useAuth();
  const { updateUser } = useAuthStore();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<"profile" | "password">("profile");
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [showAvatarMenu, setShowAvatarMenu] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const avatarMenuRef = useRef<HTMLDivElement>(null);

  // Close avatar menu when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        avatarMenuRef.current &&
        !avatarMenuRef.current.contains(event.target as Node)
      ) {
        setShowAvatarMenu(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Sync form defaults when user data loads
  const profileForm = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || "",
      email: user?.email || "",
      phone: user?.phone || "",
    },
  });

  // Reset form when user data changes
  useEffect(() => {
    if (user) {
      profileForm.reset({
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
      });
    }
  }, [user, profileForm]);

  const passwordForm = useForm<PasswordFormData>({
    resolver: zodResolver(passwordSchema),
  });

  // ── Update Profile Mutation ──
  const updateProfileMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const response = await authApi.updateProfile(data);
      return response.data.data;
    },
    onSuccess: (data) => {
      updateUser(data);
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      toast.success("Profil berhasil diperbarui");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Gagal memperbarui profil");
    },
  });

  // ── Upload Avatar Mutation ──
  const uploadAvatarMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("avatar", file);
      const response = await authApi.uploadAvatar(formData);
      return response.data.data;
    },
    onSuccess: (data) => {
      updateUser(data);
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      setAvatarPreview(null);
      setShowAvatarMenu(false);
      toast.success("Foto profil berhasil diperbarui");
    },
    onError: (error: any) => {
      setAvatarPreview(null);
      toast.error(
        error.response?.data?.message || "Gagal mengupload foto profil",
      );
    },
  });

  // ── Delete Avatar Mutation ──
  const deleteAvatarMutation = useMutation({
    mutationFn: async () => {
      const response = await authApi.deleteAvatar();
      return response.data.data;
    },
    onSuccess: (data) => {
      updateUser(data);
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      setAvatarPreview(null);
      setShowAvatarMenu(false);
      toast.success("Foto profil berhasil dihapus");
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.message || "Gagal menghapus foto profil",
      );
    },
  });

  // ── Change Password Mutation ──
  const changePasswordMutation = useMutation({
    mutationFn: authApi.changePassword,
    onSuccess: () => {
      passwordForm.reset();
      toast.success("Password berhasil diubah");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Gagal mengubah password");
    },
  });

  // ── Handlers ──
  const handleAvatarFileChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (!file) return;

      // Validate file type
      const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/jpg",
        "image/gif",
        "image/webp",
      ];
      if (!allowedTypes.includes(file.type)) {
        toast.error(
          "Format file tidak didukung. Gunakan JPEG, PNG, GIF, atau WebP.",
        );
        return;
      }

      // Validate file size (max 2MB)
      if (file.size > 2 * 1024 * 1024) {
        toast.error("Ukuran file maksimal 2MB");
        return;
      }

      // Show preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setAvatarPreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);

      // Upload
      uploadAvatarMutation.mutate(file);

      // Reset input so the same file can be selected again
      event.target.value = "";
    },
    [uploadAvatarMutation],
  );

  const handleDeleteAvatar = useCallback(() => {
    if (!user?.avatar) {
      toast.error("Tidak ada foto profil untuk dihapus");
      return;
    }
    deleteAvatarMutation.mutate();
  }, [user?.avatar, deleteAvatarMutation]);

  const onProfileSubmit = (data: ProfileFormData) => {
    const formData = new FormData();
    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined && value !== null) formData.append(key, value);
    });
    updateProfileMutation.mutate(formData);
  };

  const onPasswordSubmit = (data: PasswordFormData) => {
    changePasswordMutation.mutate(data);
  };

  // Resolve avatar URL for display
  const avatarUrl =
    avatarPreview || (user?.avatar ? storageUrl(user.avatar) : null);

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Profil Saya</h1>
          <p className="text-gray-500">Kelola informasi profil Anda</p>
        </div>

        {/* Profile Card with Avatar */}
        <Card>
          <CardContent className="py-8">
            <div className="flex flex-col items-center text-center">
              {/* Avatar with overlay */}
              <div className="relative group" ref={avatarMenuRef}>
                <div className="relative">
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt={user?.name || "Avatar"}
                      className="h-24 w-24 rounded-full object-cover border-4 border-white shadow-lg"
                    />
                  ) : (
                    <Avatar
                      name={user?.name || "U"}
                      size="xl"
                      className="!h-24 !w-24 !text-2xl border-4 border-white shadow-lg"
                    />
                  )}

                  {/* Upload overlay on hover */}
                  <button
                    type="button"
                    onClick={() => setShowAvatarMenu(!showAvatarMenu)}
                    className="absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer"
                  >
                    <Camera className="h-6 w-6 text-white" />
                  </button>

                  {/* Loading overlay */}
                  {(uploadAvatarMutation.isPending ||
                    deleteAvatarMutation.isPending) && (
                    <div className="absolute inset-0 rounded-full bg-black/50 flex items-center justify-center">
                      <div className="h-6 w-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    </div>
                  )}
                </div>

                {/* Avatar menu dropdown */}
                {showAvatarMenu && (
                  <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-10 min-w-[180px]">
                    <button
                      type="button"
                      onClick={() => {
                        fileInputRef.current?.click();
                        setShowAvatarMenu(false);
                      }}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition"
                    >
                      <Upload className="h-4 w-4 text-primary" />
                      Upload Foto Baru
                    </button>
                    {user?.avatar && (
                      <button
                        type="button"
                        onClick={handleDeleteAvatar}
                        disabled={deleteAvatarMutation.isPending}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition"
                      >
                        <Trash2 className="h-4 w-4" />
                        Hapus Foto
                      </button>
                    )}
                  </div>
                )}

                {/* Hidden file input */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/jpg,image/gif,image/webp"
                  onChange={handleAvatarFileChange}
                  className="hidden"
                />
              </div>

              <h2 className="text-xl font-bold text-gray-900 mt-4">
                {user?.name}
              </h2>
              <p className="text-gray-500">{user?.email}</p>
              <p className="text-sm text-primary mt-1 capitalize">
                {user?.role?.replace("_", " ")}
              </p>

              <Button
                variant="outline"
                size="sm"
                className="mt-4"
                leftIcon={<Upload className="h-4 w-4" />}
                onClick={() => fileInputRef.current?.click()}
                isLoading={uploadAvatarMutation.isPending}
              >
                Ubah Foto
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Tabs */}
        <div className="border-b border-gray-200">
          <nav className="flex gap-8">
            <button
              onClick={() => setActiveTab("profile")}
              className={`flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm transition ${
                activeTab === "profile"
                  ? "border-primary text-primary"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              <User className="h-4 w-4" />
              Edit Profil
            </button>
            <button
              onClick={() => setActiveTab("password")}
              className={`flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm transition ${
                activeTab === "password"
                  ? "border-primary text-primary"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              <Lock className="h-4 w-4" />
              Ubah Password
            </button>
          </nav>
        </div>

        {/* Profile Form */}
        {activeTab === "profile" && (
          <Card>
            <CardHeader>
              <CardTitle>Informasi Profil</CardTitle>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={profileForm.handleSubmit(onProfileSubmit)}
                className="space-y-4"
              >
                <Input
                  label="Nama Lengkap"
                  leftIcon={<User className="h-5 w-5" />}
                  error={profileForm.formState.errors.name?.message}
                  {...profileForm.register("name")}
                />

                <Input
                  label="Email"
                  type="email"
                  leftIcon={<Mail className="h-5 w-5" />}
                  error={profileForm.formState.errors.email?.message}
                  {...profileForm.register("email")}
                />

                <Input
                  label="Nomor Telepon"
                  leftIcon={<Phone className="h-5 w-5" />}
                  error={profileForm.formState.errors.phone?.message}
                  {...profileForm.register("phone")}
                />

                <div className="flex justify-end pt-4">
                  <Button
                    type="submit"
                    leftIcon={<Save className="h-4 w-4" />}
                    isLoading={updateProfileMutation.isPending}
                  >
                    Simpan Perubahan
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Password Form */}
        {activeTab === "password" && (
          <Card>
            <CardHeader>
              <CardTitle>Ubah Password</CardTitle>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={passwordForm.handleSubmit(onPasswordSubmit)}
                className="space-y-4"
              >
                <Input
                  label="Password Lama"
                  type="password"
                  placeholder="••••••••"
                  error={
                    passwordForm.formState.errors.current_password?.message
                  }
                  {...passwordForm.register("current_password")}
                />

                <Input
                  label="Password Baru"
                  type="password"
                  placeholder="••••••••"
                  error={passwordForm.formState.errors.password?.message}
                  {...passwordForm.register("password")}
                />

                <Input
                  label="Konfirmasi Password Baru"
                  type="password"
                  placeholder="••••••••"
                  error={
                    passwordForm.formState.errors.password_confirmation?.message
                  }
                  {...passwordForm.register("password_confirmation")}
                />

                <div className="flex justify-end pt-4">
                  <Button
                    type="submit"
                    leftIcon={<Save className="h-4 w-4" />}
                    isLoading={changePasswordMutation.isPending}
                  >
                    Ubah Password
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
