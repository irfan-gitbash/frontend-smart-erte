import { useState, useCallback, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { HiXMark, HiArrowPath, HiCamera, HiQrCode } from "react-icons/hi2";
import QRCode from "react-qr-code";
import QrScanner from "@/components/QrScanner";
import { qrLoginApi } from "@/lib/api";
import { useAuthStore } from "@/lib/store";

export default function LoginQRModal({ open, onClose }) {
  const router = useRouter();
  const { setAuth } = useAuthStore();

  const [scanMode, setScanMode] = useState(false);
  const [scanStatus, setScanStatus] = useState("idle"); // idle | scanning | verifying | success | error
  const [scanError, setScanError] = useState("");

  // QR Code state from backend
  const [qrToken, setQrToken] = useState(null);
  const [qrUrl, setQrUrl] = useState(null);
  const [qrStatus, setQrStatus] = useState("idle"); // idle | loading | ready | polling | success | expired | error
  const [qrCountdown, setQrCountdown] = useState(300);

  // Refs for intervals
  const pollingRef = useRef(null);
  const countdownRef = useRef(null);

  // Cleanup intervals
  const clearIntervals = useCallback(() => {
    if (pollingRef.current) {
      clearInterval(pollingRef.current);
      pollingRef.current = null;
    }
    if (countdownRef.current) {
      clearInterval(countdownRef.current);
      countdownRef.current = null;
    }
  }, []);

  // Generate QR code from backend
  const generateQr = useCallback(async () => {
    setQrStatus("loading");
    try {
      const response = await qrLoginApi.generate();
      const data = response.data.data;
      setQrToken(data.token);
      setQrUrl(data.qr_url);
      setQrCountdown(data.expires_in || 300);
      setQrStatus("ready");
    } catch (error) {
      console.error("Generate QR error:", error);
      setQrStatus("error");
    }
  }, []);

  // Start polling for QR login confirmation
  useEffect(() => {
    if (qrStatus === "ready" && qrToken && open && !scanMode) {
      setQrStatus("polling");

      pollingRef.current = setInterval(async () => {
        try {
          const response = await qrLoginApi.checkStatus(qrToken);
          const data = response.data.data;

          if (data.status === "confirmed") {
            clearIntervals();
            setQrStatus("success");

            // Save auth and redirect
            setAuth(data.user, data.token);
            setTimeout(() => {
              onClose();
              window.location.href = "/dashboard";
            }, 1500);
          } else if (data.status === "expired") {
            clearIntervals();
            setQrStatus("expired");
          }
        } catch {
          // Silently continue polling on network errors
        }
      }, 3000);

      countdownRef.current = setInterval(() => {
        setQrCountdown((prev) => {
          if (prev <= 1) {
            clearIntervals();
            setQrStatus("expired");
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => clearIntervals();
  }, [
    qrStatus,
    qrToken,
    open,
    scanMode,
    clearIntervals,
    setAuth,
    router,
    onClose,
  ]);

  // Auto-generate QR when modal opens (not in scan mode)
  useEffect(() => {
    if (open && !scanMode && qrStatus === "idle") {
      generateQr();
    }
  }, [open, scanMode, qrStatus, generateQr]);

  // Reset everything when modal closes
  useEffect(() => {
    if (!open) {
      clearIntervals();
      setScanMode(false);
      setScanStatus("idle");
      setScanError("");
      setQrToken(null);
      setQrUrl(null);
      setQrStatus("idle");
      setQrCountdown(300);
    }
  }, [open, clearIntervals]);

  // Cleanup on unmount
  useEffect(() => {
    return () => clearIntervals();
  }, [clearIntervals]);

  if (!open) return null;

  // Refresh QR code
  const handleRefreshQr = () => {
    clearIntervals();
    setQrToken(null);
    setQrUrl(null);
    setQrStatus("idle");
    setQrCountdown(300);
    generateQr();
  };

  // Helper: auto-generate fresh token and login via scanLogin
  const autoGenerateAndLogin = async () => {
    try {
      const genResponse = await qrLoginApi.generate();
      const freshToken = genResponse.data.data.token;
      const scanResponse = await qrLoginApi.scanLogin(freshToken);
      const scanData = scanResponse.data.data;

      if (scanData.action === "login" && scanData.token) {
        setAuth(scanData.user, scanData.token);
        setScanStatus("success");
        setTimeout(() => {
          onClose();
          window.location.href = "/dashboard";
        }, 1500);
        return true;
      }
    } catch {
      // fallthrough
    }
    return false;
  };

  // Handle QR scanned from camera
  const handleQrScanned = async (scannedValue) => {
    setScanStatus("verifying");
    setScanError("");

    // Extract token from scanned URL
    let token = scannedValue;
    try {
      const url = new URL(scannedValue);
      const urlToken = url.searchParams.get("token");
      if (urlToken) token = urlToken;
    } catch {
      // Not a URL, use as-is
    }

    // Step 1: Try scanLogin (direct login as RT/admin)
    try {
      const response = await qrLoginApi.scanLogin(token);
      const data = response.data.data;

      if (data.action === "login" && data.token) {
        setAuth(data.user, data.token);
        setScanStatus("success");
        setTimeout(() => {
          onClose();
          window.location.href = "/dashboard";
        }, 1500);
        return;
      }
    } catch {
      // scanLogin failed, continue
    }

    // Step 2: Try checkStatus (token might be confirmed by another device)
    try {
      const statusResponse = await qrLoginApi.checkStatus(token);
      const statusData = statusResponse.data.data;

      if (statusData.status === "confirmed" && statusData.token) {
        setAuth(statusData.user, statusData.token);
        setScanStatus("success");
        setTimeout(() => {
          onClose();
          window.location.href = "/dashboard";
        }, 1500);
        return;
      }
    } catch {
      // checkStatus failed, continue
    }

    // Step 3: Recovery - token is expired/invalid/not found
    // Auto-generate a fresh token and login automatically
    const recovered = await autoGenerateAndLogin();
    if (!recovered) {
      setScanStatus("error");
      setScanError("Gagal login via QR. Silakan coba scan ulang.");
    }
  };

  const handleScanReset = () => {
    setScanStatus("idle");
    setScanError("");
  };

  const formatCountdown = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-white w-[95%] sm:w-[90%] max-w-md rounded-2xl shadow-xl p-4 sm:p-6 animate-[scaleIn_0.25s_ease-out] max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 transition"
        >
          <HiXMark size={22} />
        </button>
        <div className="text-center mb-4 sm:mb-6">
          <h3 className="text-xl sm:text-2xl font-bold text-gray-800">
            Masuk sebagai RT
          </h3>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Scan QR Code melalui aplikasi Smart ERTE
          </p>
        </div>

        {/* === CAMERA SCAN MODE === */}
        {scanMode ? (
          <div className="space-y-4">
            {(scanStatus === "idle" || scanStatus === "scanning") && (
              <>
                <QrScanner
                  isActive={
                    scanMode &&
                    (scanStatus === "idle" || scanStatus === "scanning")
                  }
                  onScan={(value) => {
                    setScanStatus("scanning");
                    handleQrScanned(value);
                  }}
                  onError={(err) => {
                    setScanError(err);
                  }}
                  onClose={() => {
                    setScanMode(false);
                    setScanStatus("idle");
                    setScanError("");
                  }}
                />

                {/* Instruksi kamera */}
                <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 sm:p-4 text-xs text-blue-700">
                  <p className="font-medium text-blue-800 mb-1.5">
                    Cara Scan QR Code:
                  </p>
                  <ol className="list-decimal list-inside space-y-1">
                    <li>Izinkan akses kamera saat diminta oleh browser</li>
                    <li>Arahkan kamera ke QR Code Smart ERTE</li>
                    <li>QR Code akan otomatis terbaca</li>
                    <li>Anda akan langsung masuk ke dashboard RT</li>
                  </ol>
                </div>

                {/* Kembali ke tampilan QR */}
                <button
                  onClick={() => {
                    setScanMode(false);
                    setScanStatus("idle");
                  }}
                  className="w-full flex items-center justify-center gap-2 py-2.5 text-sm font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
                >
                  <HiQrCode className="w-4 h-4" />
                  Tampilkan QR Code
                </button>
              </>
            )}

            {scanStatus === "verifying" && (
              <div className="flex flex-col items-center py-10">
                <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4" />
                <p className="text-sm font-medium text-gray-700">
                  Memverifikasi QR code...
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Mohon tunggu sebentar
                </p>
              </div>
            )}

            {scanStatus === "success" && (
              <div className="flex flex-col items-center py-10">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                  <svg
                    className="h-10 w-10 text-green-500"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                </div>
                <p className="text-sm font-semibold text-green-700">
                  Login berhasil!
                </p>
                <p className="text-xs text-green-600 mt-1">
                  Mengalihkan ke dashboard...
                </p>
              </div>
            )}

            {scanStatus === "error" && (
              <div className="flex flex-col items-center py-8">
                <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mb-3">
                  <HiQrCode className="w-7 h-7 text-red-500" />
                </div>
                <p className="text-sm font-medium text-red-700 mb-1">
                  Gagal Memverifikasi
                </p>
                <p className="text-xs text-gray-500 text-center mb-4">
                  {scanError || "QR code tidak valid"}
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={handleScanReset}
                    className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-primary bg-primary/10 rounded-lg hover:bg-primary/20 transition"
                  >
                    <HiCamera className="w-4 h-4" />
                    Scan Ulang
                  </button>
                  <button
                    onClick={() => {
                      setScanMode(false);
                      setScanStatus("idle");
                    }}
                    className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
                  >
                    <HiQrCode className="w-4 h-4" />
                    Tampilkan QR
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <>
            {/* === QR CODE DISPLAY MODE === */}
            <div className="flex justify-center mb-4 sm:mb-6">
              <div className="relative">
                {/* Loading state */}
                {qrStatus === "loading" && (
                  <div className="w-[200px] h-[200px] sm:w-[228px] sm:h-[228px] bg-gray-50 border-2 border-dashed border-gray-200 rounded-xl flex flex-col items-center justify-center">
                    <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mb-3" />
                    <p className="text-xs text-gray-500">Membuat QR Code...</p>
                  </div>
                )}

                {/* QR Ready / Polling */}
                {(qrStatus === "ready" || qrStatus === "polling") && qrUrl && (
                  <div className="bg-white p-3 sm:p-4 rounded-xl border shadow-sm">
                    <QRCode
                      value={qrUrl}
                      size={200}
                      level="H"
                      bgColor="#ffffff"
                      fgColor="#1F2937"
                      className="w-[160px] h-[160px] sm:w-[200px] sm:h-[200px]"
                    />
                  </div>
                )}

                {/* Success */}
                {qrStatus === "success" && (
                  <div className="w-[200px] h-[200px] sm:w-[228px] sm:h-[228px] bg-green-50 border-2 border-green-200 rounded-xl flex flex-col items-center justify-center">
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-3">
                      <svg
                        className="h-10 w-10 text-green-500"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                    </div>
                    <p className="text-sm font-semibold text-green-700">
                      Login berhasil!
                    </p>
                    <p className="text-xs text-green-600 mt-1">
                      Mengalihkan ke dashboard...
                    </p>
                  </div>
                )}

                {/* Expired */}
                {qrStatus === "expired" && (
                  <div className="w-[200px] h-[200px] sm:w-[228px] sm:h-[228px] bg-gray-50 border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center">
                    <HiQrCode className="w-10 h-10 text-gray-400 mb-3" />
                    <p className="text-sm text-gray-500 font-medium mb-3">
                      QR Code kedaluwarsa
                    </p>
                    <button
                      onClick={handleRefreshQr}
                      className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-primary bg-primary/10 rounded-lg hover:bg-primary/20 transition"
                    >
                      <HiArrowPath className="w-4 h-4" />
                      Generate Ulang
                    </button>
                  </div>
                )}

                {/* Error */}
                {qrStatus === "error" && (
                  <div className="w-[200px] h-[200px] sm:w-[228px] sm:h-[228px] bg-red-50 border-2 border-dashed border-red-200 rounded-xl flex flex-col items-center justify-center">
                    <HiQrCode className="w-10 h-10 text-red-400 mb-3" />
                    <p className="text-sm text-red-500 font-medium mb-3">
                      Gagal membuat QR Code
                    </p>
                    <button
                      onClick={handleRefreshQr}
                      className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-primary bg-primary/10 rounded-lg hover:bg-primary/20 transition"
                    >
                      <HiArrowPath className="w-4 h-4" />
                      Coba Lagi
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Countdown & status */}
            {(qrStatus === "ready" || qrStatus === "polling") && (
              <div className="text-center mb-4">
                <div className="flex items-center justify-center gap-2 text-sm">
                  <div
                    className={`w-2 h-2 rounded-full animate-pulse ${
                      qrCountdown > 60
                        ? "bg-green-500"
                        : qrCountdown > 30
                          ? "bg-yellow-500"
                          : "bg-red-500"
                    }`}
                  />
                  <span className="text-gray-500">
                    Kedaluwarsa dalam{" "}
                    <span className="font-mono font-semibold text-gray-700">
                      {formatCountdown(qrCountdown)}
                    </span>
                  </span>
                </div>
                {qrStatus === "polling" && (
                  <p className="text-xs text-gray-400 mt-1">
                    Menunggu konfirmasi dari aplikasi…
                  </p>
                )}
              </div>
            )}

            <div className="bg-green-50 border border-green-100 rounded-xl p-3 sm:p-4 text-xs text-green-800">
              <ul className="list-disc list-inside space-y-1">
                <li>Pastikan Anda login sebagai RT di aplikasi</li>
                <li>QR Code bersifat sementara & aman</li>
                <li>Jangan bagikan QR ini ke pihak lain</li>
              </ul>
            </div>

            {/* Buttons: Muat ulang QR + Izinkan Kamera (responsive) */}
            <div className="mt-4 sm:mt-6 flex flex-col sm:flex-row gap-2 sm:gap-3">
              <button
                onClick={handleRefreshQr}
                disabled={qrStatus === "loading"}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 sm:py-2.5 text-sm font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 active:bg-gray-300 transition disabled:opacity-50"
              >
                <HiArrowPath
                  className={`w-4 h-4 ${qrStatus === "loading" ? "animate-spin" : ""}`}
                />
                Muat ulang QR
              </button>
              <button
                onClick={() => {
                  setScanMode(true);
                  setScanStatus("idle");
                  setScanError("");
                  clearIntervals();
                }}
                className="flex-1 flex items-center justify-center gap-2 py-3 sm:py-2.5 text-sm font-medium text-white bg-primary rounded-lg hover:bg-primary/90 active:bg-primary/80 transition shadow-sm"
              >
                <HiCamera className="w-5 h-5 sm:w-4 sm:h-4" />
                Izinkan Kamera
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
