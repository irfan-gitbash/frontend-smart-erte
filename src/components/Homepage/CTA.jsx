import React from "react";

const ImgDashboard = "/cta-dashboard.png";

const COLORS = {
  primary: "#1f8a71",
  primaryLight: "#c0dc39",
};

export default function CTA() {
  return (
    <section className="relative w-full text-white overflow-hidden">
      <div
        className="w-full mx-auto py-12 sm:py-20"
        style={{ backgroundColor: COLORS.primary }}
      >
        <div className="max-w-4xl md:max-w-5xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-12 items-center">
          <div className="relative order-2 md:order-1">
            <div className="absolute -inset-6 bg-white/10 blur-2xl rounded-3xl"></div>
            <img
              src={ImgDashboard}
              alt="Dashboard Smart ERTE"
              className="relative z-10 w-full h-auto object-cover rounded-3xl shadow-2xl"
            />
          </div>
          <div className="relative z-10 text-center md:text-left order-1 md:order-2">
            <h2 className="text-2xl sm:text-4xl md:text-5xl font-extrabold leading-tight mb-3 sm:mb-4">
              Saatnya RT Naik Kelas
            </h2>
            <p className="text-white/90 text-base sm:text-lg md:text-xl leading-relaxed mb-6 sm:mb-8">
              Kini setiap aktivitas warga bisa otomatis dan tercatat rapi.
            </p>

            <div className="flex flex-col sm:flex-row flex-wrap justify-center md:justify-start gap-3 sm:gap-4 mt-4">
              <a
                href="#download"
                className="flex items-center justify-center px-5 sm:px-6 py-2.5 sm:py-3 rounded-full bg-white text-[--p] font-semibold text-base sm:text-lg shadow-lg hover:scale-105 transition-all duration-300"
                style={{ ["--p"]: COLORS.primary }}
              >
                Mulai Sekarang
              </a>
              <a
                href="#contact"
                className="px-5 sm:px-6 py-2.5 sm:py-3 rounded-full border-2 border-white text-white font-semibold text-base sm:text-lg hover:bg-white/15 transition-all duration-300 text-center"
              >
                Hubungi Kami
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
