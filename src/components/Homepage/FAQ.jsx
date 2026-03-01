import React, { useState } from "react";

const COLORS = {
  primary: "#1f8a71",
};

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState(null);

  const toggle = (i) => {
    setOpenIndex(openIndex === i ? null : i);
  };

  const faqs = [
    {
      q: "Apa itu Smart ERTE?",
      a: "Smart ERTE adalah aplikasi manajemen lingkungan untuk memudahkan pengelolaan iuran, komunikasi warga, dan transparansi kas RT/RW.",
    },
    {
      q: "Apakah pembayaran QRIS otomatis tercatat?",
      a: "Ya. Setiap pembayaran via QRIS atau Virtual Account langsung tercatat otomatis dan real-time.",
    },
    {
      q: "Apakah ada layanan trial?",
      a: "Ada. Anda bisa mencoba Smart ERTE gratis untuk 100 warga pertama.",
    },
    {
      q: "Apakah Smart ERTE mendukung perangkat IoT seperti CCTV?",
      a: "Smart ERTE dapat terintegrasi dengan perangkat IoT yang mendukung API, seperti CCTV untuk akses kompleks atau perumahan.",
    },
  ];

  return (
    <section id="faq" className="relative z-1 py-12 sm:py-20 bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <h2
          className="text-2xl sm:text-4xl md:text-5xl font-bold text-center text-gray-800 mb-6 sm:mb-8"
          style={{ "--pd": COLORS.primary }}
        >
          Pertanyaan yang Sering Diajukan
        </h2>

        <div className="space-y-3 sm:space-y-4">
          {faqs.map((item, i) => (
            <div key={i} className="bg-white p-4 sm:p-5 rounded-xl shadow-sm">
              <button
                className="flex justify-between items-center w-full text-left"
                onClick={() => toggle(i)}
              >
                <span className="font-semibold text-base sm:text-lg w-full pr-2">
                  {item.q}
                </span>
                <span
                  className={`text-gray-300 transition-transform duration-300 ${
                    openIndex === i ? "rotate-180" : ""
                  }`}
                >
                  ▼
                </span>
              </button>

              <div
                className={`mt-2 text-sm sm:text-base text-gray-600 transition-all duration-300 ${
                  openIndex === i
                    ? "max-h-40 translate-y-0 opacity-100 pt-2"
                    : "max-h-0 translate-y-[-10px] opacity-0 overflow-hidden"
                }`}
              >
                {item.a}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
