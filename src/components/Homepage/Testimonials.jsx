import React, { useEffect, useState } from "react";

const COLORS = {
  primary: "#1f8a71",
};

export default function TestimonialFade() {
  const testimonials = [
    {
      name: "Budi Santoso",
      role: "Ketua RT 05",
      avatar: "https://i.pravatar.cc/100?img=1",
      text: "Smart ERTE sangat membantu pencatatan kas dan administrasi warga. Semua lebih rapi dan transparan.",
    },
    {
      name: "Siti Aulia",
      role: "Warga",
      avatar: "https://i.pravatar.cc/100?img=2",
      text: "Bayar iuran lewat QRIS jadi super cepat. Riwayat langsung masuk otomatis ke aplikasi.",
    },
    {
      name: "Hendra Wijaya",
      role: "Bendahara",
      avatar: "https://i.pravatar.cc/100?img=3",
      text: "Fitur keuangan Smart ERTE membuat semua pencatatan lebih mudah dan bisa diekspor kapan saja.",
    },
  ];

  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % testimonials.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [testimonials.length]);

  return (
    <section id="testimoni" className="relative bg-white z-1 py-12 sm:py-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
        <h2
          className="text-2xl sm:text-4xl md:text-5xl font-bold text-gray-800 mb-2"
          style={{ ["--pd"]: COLORS.primary }}
        >
          Cerita Sukses Komunitas
        </h2>
        <p className="text-base sm:text-lg md:text-xl text-gray-700 mb-8 sm:mb-10">
          Kata Mereka Tentang Smart ERTE
        </p>

        <div className="relative h-56 sm:h-48">
          {testimonials.map((t, i) => (
            <div
              key={i}
              className={`absolute inset-0 transition-opacity duration-700 ease-in-out
                ${i === index ? "opacity-100" : "opacity-0"}
              `}
            >
              <div className="flex items-center justify-center gap-4 mb-4">
                <img
                  src={t.avatar}
                  alt={t.name}
                  className="w-14 h-14 rounded-full shadow object-cover"
                />
                <div className="text-left">
                  <h4 className="font-semibold text-lg text-gray-800">
                    {t.name}
                  </h4>
                  <p className="text-sm text-gray-500">{t.role}</p>
                </div>
              </div>

              <div className="flex justify-center px-2">
                <div className="relative bg-white p-4 sm:p-5 rounded-2xl shadow-lg max-w-xl border border-gray-100">
                  <p className="text-sm sm:text-base text-gray-700 italic leading-relaxed text-center">
                    “{t.text}”
                  </p>
                  <div className="absolute left-1/2 transform -translate-x-1/2 top-[-6px] w-3 h-3 bg-white rotate-45 border-l border-t border-gray-100" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
