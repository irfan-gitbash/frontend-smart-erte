import React from "react";

const FounderBg = "/founder.jpeg";

const COLORS = {
  primary: "#1f8a71",
  primaryLight: "#c0dc39",
};

export default function VisionMission() {
  return (
    <section className="relative w-full flex items-center">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${FounderBg})` }}
      />

      <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px]" />

      <div className="relative z-10 max-w-6xl mx-auto px-6 py-24">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16 text-white">
          {/* Visi */}
          <div>
            <p
              className="uppercase text-lg text-[--pd] mb-4"
              style={{ "--pd": COLORS.primaryLight }}
            >
              Visi
            </p>
            <h2 className="text-4xl md:text-5xl font-bold leading-tight mb-6">
              Membangun Ekosistem <br /> RT Digital yang Terpercaya
            </h2>
            <p className="text-lg text-white/90 leading-relaxed">
              Menjadi platform manajemen lingkungan terdepan yang menghubungkan
              warga, pengurus RT, dan teknologi secara transparan, efisien, dan
              berkelanjutan.
            </p>
          </div>

          {/* Misi */}
          <div>
            <p
              className="uppercase text-lg text-[--pd] mb-4"
              style={{ "--pd": COLORS.primaryLight }}
            >
              Misi
            </p>
            <ul className="space-y-6 text-lg text-white">
              <li className="flex gap-4">
                <span
                  className="mt-2 w-2 h-2 bg-[--bg] rounded-full shrink-0"
                  style={{ "--bg": COLORS.primaryLight }}
                />
                <span>
                  Menyederhanakan pengelolaan administrasi dan keuangan RT
                  melalui sistem digital terintegrasi.
                </span>
              </li>
              <li className="flex gap-4">
                <span
                  className="mt-2 w-2 h-2 bg-[--bg] rounded-full shrink-0"
                  style={{ "--bg": COLORS.primaryLight }}
                />
                <span>
                  Meningkatkan transparansi, keamanan, dan kepercayaan antar
                  warga dan pengurus lingkungan.
                </span>
              </li>
              <li className="flex gap-4">
                <span
                  className="mt-2 w-2 h-2 bg-[--bg] rounded-full shrink-0"
                  style={{ "--bg": COLORS.primaryLight }}
                />
                <span>
                  Menghadirkan inovasi berbasis IoT dan data untuk lingkungan
                  yang lebih aman dan tertata.
                </span>
              </li>
              <li className="flex gap-4">
                <span
                  className="mt-2 w-2 h-2 bg-[--bg] rounded-full shrink-0"
                  style={{ "--bg": COLORS.primaryLight }}
                />
                <span>
                  Mendukung transformasi digital RT di seluruh Indonesia.
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
