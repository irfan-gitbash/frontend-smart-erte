"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { Camera, CameraOff, RefreshCw, X } from "lucide-react";
import { Html5Qrcode } from "html5-qrcode";

interface QrScannerProps {
  onScan: (result: string) => void;
  onError?: (error: string) => void;
  onClose?: () => void;
  isActive: boolean;
}

export default function QrScanner({
  onScan,
  onError,
  onClose,
  isActive,
}: QrScannerProps) {
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const hasScannedRef = useRef(false);
  const containerIdRef = useRef(`qr-reader-${Date.now()}`);

  const [cameraStatus, setCameraStatus] = useState<
    "idle" | "requesting" | "active" | "denied" | "error" | "unsupported"
  >("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [facingMode, setFacingMode] = useState<"environment" | "user">(
    "environment",
  );

  // Stop camera and cleanup
  const stopCamera = useCallback(async () => {
    try {
      if (scannerRef.current) {
        const state = scannerRef.current.getState();
        // State 2 = SCANNING, State 3 = PAUSED
        if (state === 2 || state === 3) {
          await scannerRef.current.stop();
        }
        scannerRef.current.clear();
        scannerRef.current = null;
      }
    } catch (err) {
      console.warn("Scanner cleanup:", err);
      scannerRef.current = null;
    }
  }, []);

  // Start camera with html5-qrcode
  const startCamera = useCallback(async () => {
    if (hasScannedRef.current) return;

    setCameraStatus("requesting");
    setErrorMessage("");

    // Check if mediaDevices is available (needs HTTPS or localhost)
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraStatus("unsupported");
      setErrorMessage(
        "Browser tidak mendukung akses kamera. Gunakan HTTPS atau browser modern (Chrome/Firefox).",
      );
      onError?.("Browser tidak mendukung akses kamera");
      return;
    }

    try {
      // Clean up any existing scanner
      await stopCamera();

      // Small delay to ensure DOM is ready
      await new Promise((r) => setTimeout(r, 300));

      const containerId = containerIdRef.current;
      const container = document.getElementById(containerId);
      if (!container) {
        setCameraStatus("error");
        setErrorMessage("Container kamera tidak ditemukan.");
        return;
      }

      const scanner = new Html5Qrcode(containerId, { verbose: false });
      scannerRef.current = scanner;

      await scanner.start(
        { facingMode: facingMode },
        {
          fps: 10,
          qrbox: { width: 220, height: 220 },
          aspectRatio: 1.0,
          disableFlip: false,
        },
        // Success callback - QR code detected
        (decodedText: string) => {
          if (!hasScannedRef.current) {
            hasScannedRef.current = true;
            onScan(decodedText);
            // Stop scanning after successful read
            scanner.stop().catch(() => {});
          }
        },
        // Error callback (fires on every non-QR frame, ignore)
        () => {},
      );

      setCameraStatus("active");
    } catch (err: any) {
      console.error("Camera error:", err);

      const errMsg = typeof err === "string" ? err : err?.message || "";

      if (
        errMsg.includes("NotAllowedError") ||
        errMsg.includes("Permission") ||
        errMsg.includes("denied")
      ) {
        setCameraStatus("denied");
        setErrorMessage(
          "Izin kamera ditolak. Silakan izinkan akses kamera di pengaturan browser Anda.",
        );
        onError?.("Izin kamera ditolak");
      } else if (
        errMsg.includes("NotFoundError") ||
        errMsg.includes("not found") ||
        errMsg.includes("Requested device not found")
      ) {
        setCameraStatus("error");
        setErrorMessage(
          "Kamera tidak ditemukan. Pastikan perangkat memiliki kamera.",
        );
        onError?.("Kamera tidak ditemukan");
      } else if (
        errMsg.includes("NotReadableError") ||
        errMsg.includes("Could not start")
      ) {
        setCameraStatus("error");
        setErrorMessage(
          "Kamera sedang digunakan oleh aplikasi lain. Tutup aplikasi tersebut dan coba lagi.",
        );
        onError?.("Kamera sedang digunakan");
      } else {
        setCameraStatus("error");
        setErrorMessage(
          `Gagal mengakses kamera. ${errMsg || "Pastikan kamera tersedia dan izin diberikan."}`,
        );
        onError?.(`Gagal mengakses kamera: ${errMsg}`);
      }
    }
  }, [facingMode, onError, onScan, stopCamera]);

  // Handle camera lifecycle
  useEffect(() => {
    if (isActive) {
      hasScannedRef.current = false;
      startCamera();
    } else {
      stopCamera();
      setCameraStatus("idle");
    }

    return () => {
      stopCamera();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isActive]);

  // Switch camera facing mode
  const switchCamera = async () => {
    await stopCamera();
    setFacingMode((prev) => (prev === "environment" ? "user" : "environment"));
  };

  // Re-trigger camera when facingMode changes
  useEffect(() => {
    if (isActive && (cameraStatus === "active" || cameraStatus === "idle")) {
      hasScannedRef.current = false;
      startCamera();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [facingMode]);

  // Retry camera
  const handleRetry = () => {
    hasScannedRef.current = false;
    startCamera();
  };

  if (!isActive) return null;

  return (
    <div className="relative w-full">
      {/* Camera View Container */}
      <div className="relative overflow-hidden rounded-xl border-2 border-primary/20 bg-black">
        {/* html5-qrcode renders camera feed into this div */}
        <div
          id={containerIdRef.current}
          className={`${cameraStatus === "active" ? "block" : "hidden"} w-full`}
          style={{
            minHeight:
              cameraStatus === "active" ? "clamp(220px, 55vw, 360px)" : "0",
          }}
        />

        {/* Viewfinder overlay when camera is active */}
        {cameraStatus === "active" && (
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
            <div className="w-[55vw] max-w-[220px] h-[55vw] max-h-[220px] border-2 border-white/40 rounded-2xl shadow-[0_0_0_9999px_rgba(0,0,0,0.35)]" />
          </div>
        )}

        {/* Requesting permission */}
        {cameraStatus === "requesting" && (
          <div className="w-full bg-gray-900 flex flex-col items-center justify-center px-4 py-8 sm:p-12 min-h-[200px] sm:min-h-[280px]">
            <div className="relative">
              <Camera className="h-10 w-10 sm:h-14 sm:w-14 text-white/80 animate-pulse" />
              <div className="absolute -top-1 -right-1 w-3 h-3 sm:w-4 sm:h-4 bg-primary rounded-full animate-ping" />
            </div>
            <p className="text-white/90 text-xs sm:text-sm font-medium mt-4 sm:mt-5">
              Meminta izin kamera...
            </p>
            <p className="text-white/60 text-[11px] sm:text-xs mt-1.5 sm:mt-2 text-center max-w-[220px] sm:max-w-[250px] leading-relaxed">
              Klik <strong>&quot;Izinkan / Allow&quot;</strong> pada popup
              browser untuk mengaktifkan kamera
            </p>
          </div>
        )}

        {/* Camera denied */}
        {cameraStatus === "denied" && (
          <div className="w-full bg-gray-50 flex flex-col items-center justify-center px-4 py-6 sm:p-8 min-h-[240px]">
            <div className="w-12 h-12 sm:w-16 sm:h-16 bg-red-100 rounded-full flex items-center justify-center mb-3 sm:mb-4">
              <CameraOff className="h-6 w-6 sm:h-8 sm:w-8 text-red-500" />
            </div>
            <p className="text-xs sm:text-sm font-semibold text-gray-800 mb-1.5 sm:mb-2 text-center">
              Izin Kamera Ditolak
            </p>
            <p className="text-[11px] sm:text-xs text-gray-500 text-center mb-3 sm:mb-4 max-w-[260px] sm:max-w-[280px] leading-relaxed">
              {errorMessage}
            </p>
            <button
              type="button"
              onClick={handleRetry}
              className="w-full max-w-[200px] inline-flex items-center justify-center gap-2 px-4 py-2.5 sm:py-2.5 text-xs sm:text-sm font-medium text-white bg-primary rounded-lg hover:bg-primary/90 active:bg-primary/80 transition-colors"
            >
              <RefreshCw className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              Coba Lagi
            </button>
            <div className="mt-3 sm:mt-4 bg-amber-50 border border-amber-200 rounded-lg p-2.5 sm:p-3 w-full max-w-[300px]">
              <p className="text-[11px] sm:text-xs text-amber-700 leading-relaxed">
                <strong>Cara mengizinkan kamera:</strong>
                <br />
                1. Klik ikon 🔒 di address bar browser
                <br />
                2. Pilih <em>Izin Situs / Site Settings</em>
                <br />
                3. Ubah Kamera menjadi <em>Izinkan / Allow</em>
                <br />
                4. Muat ulang halaman ini
              </p>
            </div>
          </div>
        )}

        {/* Error / Unsupported */}
        {(cameraStatus === "error" || cameraStatus === "unsupported") && (
          <div className="w-full bg-gray-50 flex flex-col items-center justify-center px-4 py-6 sm:p-8 min-h-[220px]">
            <div className="w-12 h-12 sm:w-16 sm:h-16 bg-red-100 rounded-full flex items-center justify-center mb-3 sm:mb-4">
              <CameraOff className="h-6 w-6 sm:h-8 sm:w-8 text-red-500" />
            </div>
            <p className="text-xs sm:text-sm font-semibold text-gray-800 mb-1.5 sm:mb-2 text-center">
              {cameraStatus === "unsupported"
                ? "Browser Tidak Didukung"
                : "Gagal Mengakses Kamera"}
            </p>
            <p className="text-[11px] sm:text-xs text-gray-500 text-center mb-3 sm:mb-4 max-w-[260px] sm:max-w-[280px] leading-relaxed">
              {errorMessage}
            </p>
            <button
              type="button"
              onClick={handleRetry}
              className="w-full max-w-[200px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-medium text-white bg-primary rounded-lg hover:bg-primary/90 active:bg-primary/80 transition-colors"
            >
              <RefreshCw className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              Coba Lagi
            </button>
          </div>
        )}
      </div>

      {/* Camera controls */}
      {cameraStatus === "active" && (
        <div className="flex items-center justify-center gap-2 sm:gap-3 mt-2.5 sm:mt-3">
          <button
            type="button"
            onClick={switchCamera}
            className="inline-flex items-center gap-1.5 px-3 py-2 sm:py-2 text-[11px] sm:text-xs font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 active:bg-gray-300 transition-colors min-h-[36px] sm:min-h-0"
            title="Ganti kamera depan/belakang"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Ganti Kamera
          </button>
          {onClose && (
            <button
              type="button"
              onClick={() => {
                stopCamera();
                onClose();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 sm:py-2 text-[11px] sm:text-xs font-medium text-red-600 bg-red-50 rounded-lg hover:bg-red-100 active:bg-red-200 transition-colors min-h-[36px] sm:min-h-0"
            >
              <X className="h-3.5 w-3.5" />
              Tutup Kamera
            </button>
          )}
        </div>
      )}
    </div>
  );
}
