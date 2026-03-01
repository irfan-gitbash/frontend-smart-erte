import React from "react";

const HeroAbout = "/banner.png";

const COLORS = {
  primary: "#1f8a71",
};

export default function HeroSection() {
  return (
    <section
      className="relative flex items-center bg-[--bg] overflow-hidden md:h-[80vh]"
      style={{ ["--bg"]: COLORS.primary }}
    >
      <div className="relative z-10 max-w-6xl mx-auto px-6 py-32 pb-12 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
        <div className="text-white">
          <h1 className="text-3xl md:text-5xl font-bold leading-tight mb-6">
            Kenalan dengan Smart ERTE
          </h1>
          <p className="text-base md:text-lg text-white/90 leading-relaxed">
            Smart ERTE merupakan platform digital yang dirancang untuk
            memfasilitasi pengelolaan lingkungan residensial RT (Rukun
            Tetangga), termasuk kompleks perumahan, apartemen, klaster, dan
            rumah kos. Aplikasi ini menyediakan sistem pembayaran iuran
            terintegrasi, donasi terstruktur, serta fitur permintaan bantuan
            darurat.
          </p>
        </div>
        <div className="text-end">
          <img
            src={HeroAbout}
            alt="Smart ERTE Features"
            className="w-full h-auto scale-150"
          />
        </div>
      </div>
    </section>
  );
}
