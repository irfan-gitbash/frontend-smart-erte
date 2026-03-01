import React, { useEffect } from "react";
import { FaGooglePlay, FaApple } from "react-icons/fa6";
import { HiXMark } from "react-icons/hi2";

export default function DownloadModal({ open, onClose }) {
  // Lock scroll ketika modal terbuka
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "auto";
    return () => (document.body.style.overflow = "auto");
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative w-[90%] max-w-md bg-white rounded-2xl shadow-xl p-8 animate-scaleIn">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 transition"
        >
          <HiXMark size={24} />
        </button>
        <h3 className="text-2xl font-bold text-center mb-2">Download Smart ERTE</h3>
        <p className="text-gray-600 text-center mb-6">Kelola lingkungan RT langsung dari genggaman</p>

        <div className="flex flex-col gap-4">
          <a
            href="https://play.google.com/store/apps/details?id=asia.sct.erte"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-3 bg-gray-900 text-white py-3 rounded-xl font-semibold hover:opacity-90 transition"
          >
            <FaGooglePlay size={20} />
            Google Play Store
          </a>

          <button
            disabled
            className="flex items-center justify-center gap-3 bg-gray-200 text-gray-400 py-3 rounded-xl cursor-not-allowed"
          >
            <FaApple size={22} />
            App Store (Segera Hadir)
          </button>
        </div>

        <p className="text-xs text-gray-400 text-center mt-6">Tersedia gratis untuk RT & warga</p>
      </div>
    </div>
  );
}
