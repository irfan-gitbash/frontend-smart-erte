import React, { useState } from "react";

const COLORS = {
  primary: "#1f8a71",
  primaryLight: "#c0dc39",
  warning: "#fc7401",
};

const packages = [
  {
    key: "dasar",
    title: "Dasar",
    subtitle: "Untuk RT yang baru mulai digitalisasi.",
    price: "Gratis",
    priceNote: "hingga 100 warga",
    button: "Mulai Gratis",
    gradient: "from-gray-200 via-white to-gray-300",
    buttonClass: "bg-gray-900",
    features: [
      "Pembayaran QRIS & Virtual Account",
      "Pencatatan Keuangan",
      "Data Warga Penerima Tagihan",
      "Pengumuman & Notifikasi",
      "Penyimpanan Nomor Penting",
      "Keamanan & Lapor RT",
      "Export Laporan Keuangan",
      "Akses aplikasi mobile",
    ],
  },
  {
    key: "premium",
    title: "Premium",
    subtitle: "Untuk lingkungan yang ingin otomatis & lengkap.",
    price: "Rp100.000",
    priceNote: "/ RT / bulan",
    badge: "Terpopuler",
    button: "Pilih Premium",
    gradient: "from-[--p] via-[--pl] to-[--p]",
    buttonClass: "bg-[--p]",
    features: [
      "Semua fitur Paket Dasar",
      "Tanpa Batas Warga",
      "Akses Dashboard RT",
      "Integrasi IoT Gate & CCTV",
      "Penyimpanan Data Kependudukan",
      "Analisa Keuangan",
      "Data Tunggakan Pembayaran",
      "Support Prioritas",
    ],
  },
  {
    key: "enterprise",
    title: "Enterprise",
    subtitle: "Untuk pengembang & estate management.",
    price: "Harga Khusus",
    priceNote: "Sesuai skala & integrasi",
    badge: "Developer",
    button: "Hubungi Kami",
    gradient: "from-yellow-200 via-orange-300 to-yellow-400",
    buttonClass: "bg-orange-500",
    features: [
      "Semua fitur Premium",
      "Dashboard Developer",
      "White Label & Custom Domain",
      "Sistem Billing Per Unit",
      "API & Integrasi",
      "Pelatihan Admin",
      "Service Level Agreement",
    ],
  },
];

export default function Pricing() {
  const [open, setOpen] = useState(null);

  const toggle = (key) => {
    setOpen(open === key ? null : key);
  };

  return (
    <section
      id="harga"
      className="relative z-[1] px-3 py-12 sm:py-20 bg-white overflow-x-hidden"
    >
      <div className="max-w-6xl mx-auto text-center px-4">
        <h2 className="text-2xl sm:text-4xl md:text-5xl text-gray-800">
          Pilih Paket yang Cocok
        </h2>
        <p className="mt-3 sm:mt-4 text-gray-600 text-base sm:text-lg">
          Mulai dari RT kecil hingga pengembang perumahan skala besar.
        </p>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 mt-8 sm:mt-12 md:mt-20 grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-10">
        {packages.map((pkg) => (
          <div
            key={pkg.key}
            className={`relative p-[2px] rounded-3xl bg-gradient-to-br ${pkg.gradient}`}
            style={{
              "--p": COLORS.primary,
              "--pl": COLORS.primaryLight,
            }}
          >
            <div className="bg-white rounded-3xl p-10 h-full relative flex flex-col">
              {pkg.badge && (
                <div
                  className={`absolute -top-4 left-0 right-0 mx-auto w-fit px-4 py-1 rounded-full text-sm font-semibold text-white ${
                    pkg.key === "enterprise" ? "bg-orange-500" : ""
                  }`}
                  style={
                    pkg.key === "premium" ? { background: COLORS.primary } : {}
                  }
                >
                  {pkg.badge}
                </div>
              )}

              <h3
                className="text-3xl font-bold text-center"
                style={{
                  color:
                    pkg.key === "enterprise"
                      ? COLORS.warning
                      : pkg.key === "premium"
                        ? COLORS.primary
                        : "#111",
                }}
              >
                {pkg.title}
              </h3>

              <p className="text-center text-gray-500 mt-2 text-sm">
                {pkg.subtitle}
              </p>

              <div className="text-center mt-6">
                <div
                  className="text-4xl font-extrabold"
                  style={{
                    color:
                      pkg.key === "enterprise"
                        ? COLORS.warning
                        : pkg.key === "premium"
                          ? COLORS.primary
                          : "#111",
                  }}
                >
                  {pkg.price}
                </div>
                <div className="text-gray-500 text-sm">{pkg.priceNote}</div>
              </div>

              {/* ACCORDION HEADER (mobile only clickable) */}
              <button
                onClick={() => toggle(pkg.key)}
                className="md:hidden mt-6 w-full flex justify-between items-center text-sm font-semibold text-gray-800"
              >
                Detail Paket
                <span>{open === pkg.key ? "▲" : "▼"}</span>
              </button>

              {/* ACCORDION CONTENT */}
              <div
                className={`
                  overflow-hidden transition-all duration-300
                  ${open === pkg.key ? "max-h-[600px] mt-4" : "max-h-0"}
                  md:max-h-full md:mt-8 md:overflow-visible mb-5
                `}
              >
                <ul className="list-disc pl-5 space-y-4 text-sm text-gray-700">
                  {pkg.features.map((f, i) => (
                    <li key={i}>{f}</li>
                  ))}
                </ul>
              </div>

              <button
                className={`mt-auto w-full py-4 rounded-full text-white font-semibold ${pkg.buttonClass}`}
                style={
                  pkg.key === "premium" ? { background: COLORS.primary } : {}
                }
              >
                {pkg.button || "Hubungi Sales"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
