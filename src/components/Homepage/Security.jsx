import React from "react";

const COLORS = {
    primary: "#1f8a71",
    primaryLight: "#c0dc39",
    background: "#F5FAF8",
    textDark: "#0F1724",
};

export default function SecurityComplianceSection() {
  const items = [
    {
      icon: "🔐",
      title: "Data Terenkripsi",
      desc: "Seluruh data warga, laporan, dan transaksi dilindungi dengan enkripsi end-to-end."
    },
    {
      icon: "🏦",
      title: "Payment Gateway Resmi",
      desc: "Terintegrasi QRIS & Virtual Account melalui payment gateway berizin Bank Indonesia."
    },
    {
      icon: "🧾",
      title: "Audit & Transparansi",
      desc: "Setiap aktivitas tercatat otomatis dan dapat ditelusuri oleh pengurus RT."
    },
    {
      icon: "☁️",
      title: "Cloud & Backup Rutin",
      desc: "Sistem berjalan di cloud dengan backup berkala untuk menjaga ketersediaan data."
    },
    {
      icon: "🇮🇩",
      title: "Server Indonesia",
      desc: "Data disimpan dan diproses di server Indonesia sesuai regulasi nasional."
    },
    {
      icon: "👥",
      title: "Kontrol Akses Berjenjang",
      desc: "Hak akses dibedakan untuk RT, Bendahara, dan Warga demi keamanan maksimal."
    }
  ];

  return (
    <section id="keamanan" className="relative z-1 py-20 bg-white">
      <div className="max-w-6xl mx-auto px-6">

        {/* Heading */}
        <div className="text-center max-w-3xl mx-auto">
          <h2 className="text-3xl md:text-5xl font-bold text-primary">
            Keamanan & Kepatuhan Terjamin
          </h2>
          <p className="mt-4 text-gray-600 text-base md:text-lg">
            Smart ERTE dirancang dengan standar keamanan tinggi untuk melindungi
            data warga dan memastikan transaksi digital yang aman dan transparan.
          </p>
        </div>

        {/* Content Grid */}
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, index) => (
            <div
              key={index}
              className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition"
            >
              <div className="text-3xl">{item.icon}</div>
              <h3 className="mt-4 text-lg font-semibold text-gray-800">
                {item.title}
              </h3>
              <p className="mt-2 text-sm text-gray-600 leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
