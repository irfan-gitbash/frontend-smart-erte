import React from "react";

const COLORS = {
  primary: "#1f8a71",
  background: "#c0dc39",
};

export default function HowItWorksCompact() {
  const steps = [
    { title: "Daftar RT", desc: "Buat akun & atur lingkungan" },
    { title: "Undang Warga", desc: "Warga gabung via link WhatsApp" },
    {
      title: "Kelola Iuran",
      desc: "Pengingat pembayaran dan tagihan otomatis",
    },
    { title: "Komunikasi", desc: "Berita kegiatan & laporan RT terpusat" },
    { title: "Monitoring", desc: "Transparansi & laporan keuangan real-time" },
  ];

  return (
    <section
      id="cara-kerja"
      className="relative z-[2] bg-white overflow-x-hidden"
    >
      <div
        className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 rounded-0 md:rounded-3xl md:shadow-xl"
        style={{ backgroundColor: COLORS.background }}
      >
        <div className="text-center mb-6 sm:mb-10">
          <h2 className="text-2xl sm:text-4xl md:text-5xl font-bold text-gray-800">
            Cara Kerja Smart ERTE
          </h2>
          <p className="text-base sm:text-lg mt-2 text-gray-700">
            Sederhana, cepat, dan terintegrasi
          </p>
        </div>

        <div className="relative hidden md:block">
          <div className="absolute top-1/2 left-0 right-0 h-[2px] bg-white"></div>

          <div className="grid grid-cols-5 gap-6 relative z-10">
            {steps.map((item, i) => (
              <StepCard key={i} index={i} item={item} />
            ))}
          </div>
        </div>

        <div className="md:hidden">
          <div className="flex gap-3 sm:gap-4 overflow-x-auto snap-x snap-mandatory pb-4 -mx-4 sm:-mx-6 px-4 sm:px-6">
            {steps.map((item, i) => (
              <div key={i} className="snap-center shrink-0 w-[75%] sm:w-[80%]">
                <StepCard index={i} item={item} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ================= STEP CARD ================= */
function StepCard({ item, index }) {
  return (
    <div className="bg-white rounded-xl p-6 text-center shadow-sm hover:shadow-md transition h-full">
      <div
        className="mx-auto w-10 h-10 rounded-full flex items-center justify-center font-bold mb-3 text-white"
        style={{ backgroundColor: COLORS.primary }}
      >
        {index + 1}
      </div>

      <h4 className="font-semibold text-gray-800 text-lg">{item.title}</h4>

      <p className="mt-1 text-sm text-gray-600 leading-relaxed">{item.desc}</p>
    </div>
  );
}
