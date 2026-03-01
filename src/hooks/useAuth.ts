"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { authApi } from "@/lib/api";
import { useAuthStore } from "@/lib/store";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

export function useAuth() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const {
    user,
    isAuthenticated,
    setAuth,
    logout: storeLogout,
  } = useAuthStore();

  const loginMutation = useMutation({
    mutationFn: authApi.login,
    onSuccess: (response) => {
      const { user, token } = response.data.data;
      setAuth(user, token);
      toast.success("Login berhasil!");
      router.push("/dashboard");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Login gagal");
    },
  });

  // Bersihkan semua cache, storage, dan cookies lalu redirect ke halaman utama
  const clearAllCacheAndRedirect = async () => {
    // 1. Hapus semua cookies
    document.cookie.split(";").forEach((c) => {
      document.cookie = c
        .replace(/^ +/, "")
        .replace(/=.*/, "=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/;");
    });

    // 2. Hapus semua localStorage & sessionStorage
    localStorage.clear();
    sessionStorage.clear();

    // 3. Hapus Cache Storage (Service Worker caches)
    if ("caches" in window) {
      const cacheNames = await caches.keys();
      await Promise.all(cacheNames.map((name) => caches.delete(name)));
    }

    // 4. Redirect ke halaman utama (hard reload, skip bfcache)
    window.location.replace("http://localhost:3000/");
  };

  const logoutMutation = useMutation({
    mutationFn: authApi.logout,
    onSuccess: () => {
      storeLogout();
      queryClient.clear();
      toast.success("Logout berhasil!");
      clearAllCacheAndRedirect();
    },
    onError: () => {
      storeLogout();
      queryClient.clear();
      clearAllCacheAndRedirect();
    },
  });

  const profileQuery = useQuery({
    queryKey: ["profile"],
    queryFn: async () => {
      const response = await authApi.me();
      return response.data.data;
    },
    enabled: isAuthenticated,
    staleTime: 5 * 60 * 1000,
  });

  return {
    user: user || profileQuery.data,
    isAuthenticated,
    isLoading: loginMutation.isPending,
    login: loginMutation.mutate,
    logout: logoutMutation.mutate,
    isLoggingOut: logoutMutation.isPending,
  };
}
