"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuthStore } from "@/lib/store";
import { qrLoginApi } from "@/lib/api";
import { Loader2, CheckCircle, XCircle, QrCode } from "lucide-react";
import Link from "next/link";

export default function AutoLoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const { setAuth, isAuthenticated } = useAuthStore();

  const [status, setStatus] = useState<
    "loading" | "confirming" | "confirmed" | "login" | "error" | "expired"
  >("loading");
  const [message, setMessage] = useState("Memverifikasi QR code...");
  const [countdown, setCountdown] = useState(3);

  useEffect(() => {
    if (!token) {
      setStatus("error");
      setMessage("Token QR tidak ditemukan");
      return;
    }

    // Helper: auto-generate fresh token and login
    const autoGenerateAndLogin = async () => {
      try {
        setMessage("Membuat token baru dan login otomatis...");
        const genResponse = await qrLoginApi.generate();
        const freshToken = genResponse.data.data.token;
        const scanResponse = await qrLoginApi.scanLogin(freshToken);
        const scanData = scanResponse.data.data;

        if (scanData.action === "login" && scanData.token) {
          setAuth(scanData.user, scanData.token);
          setStatus("login");
          setMessage("Login berhasil! Mengalihkan ke dashboard...");
          setTimeout(() => {
            window.location.href = "/dashboard";
          }, 1500);
          return true;
        }
      } catch {
        // fallthrough
      }
      return false;
    };

    const verifyToken = async () => {
      try {
        // If user is already authenticated, confirm the QR token
        if (isAuthenticated) {
          setStatus("confirming");
          setMessage("Mengkonfirmasi login QR...");

          const response = await qrLoginApi.confirm(token);
          const data = response.data.data;

          setStatus("confirmed");
          setMessage(
            "Login QR berhasil dikonfirmasi! Perangkat lain akan otomatis login.",
          );

          // Redirect back to dashboard after 3 seconds
          setTimeout(() => {
            window.location.href = "/dashboard";
          }, 3000);
          return;
        }

        // Step 1: Try scanLogin first (direct login as RT/admin)
        try {
          setMessage("Memproses login otomatis...");
          const scanResponse = await qrLoginApi.scanLogin(token);
          const scanData = scanResponse.data.data;

          if (scanData.action === "login" && scanData.token) {
            setAuth(scanData.user, scanData.token);
            setStatus("login");
            setMessage("Login berhasil! Mengalihkan ke dashboard...");
            setTimeout(() => {
              window.location.href = "/dashboard";
            }, 1500);
            return;
          }
        } catch {
          // scanLogin failed, continue to verify
        }

        // Step 2: Try verify/auto-login
        try {
          const response = await qrLoginApi.verify(token);
          const data = response.data.data;

          if (data.action === "login") {
            setAuth(data.user, data.token);
            setStatus("login");
            setMessage("Login berhasil! Mengalihkan ke dashboard...");
            setTimeout(() => {
              window.location.href = "/dashboard";
            }, 1500);
            return;
          } else if (data.action === "confirmed") {
            setStatus("confirmed");
            setMessage("QR login dikonfirmasi dari perangkat ini.");
            setTimeout(() => {
              window.location.href = "/dashboard";
            }, 2000);
            return;
          }
        } catch {
          // verify failed, continue to recovery
        }

        // Step 3: Recovery — token expired/invalid/not found
        // Auto-generate fresh token and login
        const recovered = await autoGenerateAndLogin();
        if (!recovered) {
          setStatus("error");
          setMessage(
            "Gagal login otomatis. Silakan kembali ke halaman login dan coba lagi.",
          );
        }
      } catch (error: any) {
        // Final catch — try recovery before giving up
        const recovered = await autoGenerateAndLogin();
        if (!recovered) {
          const errorMsg =
            error.response?.data?.message || "Gagal memverifikasi QR code";
          if (error.response?.status === 410) {
            setStatus("expired");
            setMessage("QR code sudah kedaluwarsa. Silakan generate ulang.");
          } else {
            setStatus("error");
            setMessage(errorMsg);
          }
        }
      }
    };

    verifyToken();
  }, [token, isAuthenticated, setAuth, router]);

  // Countdown for redirect
  useEffect(() => {
    if (status === "login" || status === "confirmed") {
      const interval = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [status]);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-primary">ERTE</h1>
          <p className="mt-2 text-sm text-gray-600">
            Cerdas Kelola Ruang Tinggal
          </p>
        </div>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-10 px-6 shadow-sm rounded-lg border border-gray-100 text-center">
          {/* Loading */}
          {(status === "loading" || status === "confirming") && (
            <div className="space-y-4">
              <Loader2 className="h-16 w-16 text-primary animate-spin mx-auto" />
              <h2 className="text-lg font-semibold text-gray-900">{message}</h2>
              <p className="text-sm text-gray-500">Mohon tunggu sebentar...</p>
            </div>
          )}

          {/* Success - Login */}
          {status === "login" && (
            <div className="space-y-4">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle className="h-10 w-10 text-green-500" />
              </div>
              <h2 className="text-lg font-semibold text-green-700">
                {message}
              </h2>
              <p className="text-sm text-gray-500">
                Mengalihkan ke dashboard dalam {countdown} detik...
              </p>
              <div className="w-full bg-gray-200 rounded-full h-1.5 mt-4">
                <div
                  className="bg-green-500 h-1.5 rounded-full transition-all duration-1000"
                  style={{ width: `${((3 - countdown) / 3) * 100}%` }}
                />
              </div>
            </div>
          )}

          {/* Confirmed (authenticated user scanning) */}
          {status === "confirmed" && (
            <div className="space-y-4">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle className="h-10 w-10 text-green-500" />
              </div>
              <h2 className="text-lg font-semibold text-green-700">
                {message}
              </h2>
              <p className="text-sm text-gray-500">
                Kembali ke dashboard dalam {countdown} detik...
              </p>
            </div>
          )}

          {/* Error */}
          {status === "error" && (
            <div className="space-y-4">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto">
                <XCircle className="h-10 w-10 text-red-500" />
              </div>
              <h2 className="text-lg font-semibold text-red-700">Gagal</h2>
              <p className="text-sm text-gray-600">{message}</p>
              <Link
                href="/login"
                className="inline-flex items-center px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors mt-4"
              >
                Kembali ke Login
              </Link>
            </div>
          )}

          {/* Expired */}
          {status === "expired" && (
            <div className="space-y-4">
              <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto">
                <QrCode className="h-10 w-10 text-yellow-500" />
              </div>
              <h2 className="text-lg font-semibold text-yellow-700">
                QR Code Kedaluwarsa
              </h2>
              <p className="text-sm text-gray-600">{message}</p>
              <Link
                href="/login"
                className="inline-flex items-center px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors mt-4"
              >
                Kembali ke Login
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
