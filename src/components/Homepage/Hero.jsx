import React, { useState } from "react";
import { Parallax } from "react-scroll-parallax";

import DownloadModal from "@/components/Modal/DownloadModal";

const Mockup = "/mockup-iphone.png";
const HandMockup = "/Hand-Holding-Phone_New.avif";

const COLORS = {
  primary: "#1f8a71",
  primaryLight: "#c0dc39",
  background: "#F5FAF8",
  textDark: "#0F1724",
};

export default function Hero() {
  const [openDownload, setOpenDownload] = useState(false);
  return (
    <>
      <section id="hero" className="relative overflow-x-hidden">
        <div className="fixed z-[0] bottom inset-0 grid grid-cols-4 md:grid-cols-8 grid-rows-12 md:grid-rows-6 pointer-events-none">
          {Array.from({ length: 48 }).map((_, i) => {
            const row = Math.floor(i / 8);

            // Baris terakhir (row 5)
            if (row === 5) {
              const colors = [
                "#1f8a71",
                "#F5FAF8",
                "#c0dc39",
                "#fc7401",
                "#1f8a71",
                "#c0dc39",
                "#1f8a71",
                "#fc7401",
              ];
              const color = colors[i % colors.length];
              return (
                <div
                  key={i}
                  className="w-full h-full border-none"
                  style={{ backgroundColor: color }}
                />
              );
            }

            // Baris kedua dari akhir (row 4)
            if (row === 4) {
              return (
                <div
                  key={i}
                  className="w-full h-full bg-[#F5FAF8] border border-[#ededed]"
                />
              );
            }

            // Baris 1–4 (row 0–3)
            return (
              <div key={i} className="w-full h-full bg-[#F5FAF8] border-none" />
            );
          })}
        </div>

        <div className="relative mx-auto px-4 sm:px-6 py-20 sm:py-28 pb-0 flex flex-col items-center text-center">
          <div className="absolute z-2 bottom-0 right-0 hidden md:inline-block">
            <Parallax speed={-15}>
              <div
                style={{
                  transform: "translateY(-800px) translateX(-100px)",
                }}
              >
                <div className="bg-white p-6 rounded-2xl shadow-md w-[250px] flex flex-row content-center items-center text-left gap-4">
                  <div className="text-3xl">👦🏻</div>
                  <div>
                    <div className="text-sm text-gray-500">Warga Baru</div>
                    <div className="text-md">
                      <b>Rizky Ramadhan</b> telah bergabung
                    </div>
                  </div>
                </div>
              </div>
            </Parallax>
          </div>

          <div className="absolute z-2 bottom-0 left-0 hidden md:inline-block">
            <Parallax speed={-100}>
              <div
                style={{
                  transform: "translateY(-500px) translateX(50px)",
                }}
              >
                <div className="bg-white p-6 rounded-2xl shadow-md w-[250px] flex flex-row content-center items-center text-left gap-4">
                  <div className="text-3xl">🧾</div>
                  <div>
                    <div className="text-sm text-gray-500">
                      Pembayaran Berhasil
                    </div>
                    <div className="text-md">Rp150.000</div>
                  </div>
                </div>
              </div>
            </Parallax>
          </div>

          <div className="absolute z-2 bottom-0 right-0 hidden md:inline-block">
            <Parallax speed={-15}>
              <div
                style={{
                  transform: "translateY(-450px) translateX(-50px)",
                }}
              >
                <div className="bg-white p-6 rounded-2xl shadow-md w-[250px] flex flex-row content-center items-center text-left gap-4">
                  <div className="text-3xl">📅</div>
                  <div>
                    <div className="text-sm text-gray-500">Pengumuman</div>
                    <div className="text-md">
                      <b>Hari Minggu</b> kerja bakti
                    </div>
                  </div>
                </div>
              </div>
            </Parallax>
          </div>

          <div className="absolute z-2 bottom-0 left-0 hidden md:inline-block">
            <Parallax speed={-100}>
              <div
                style={{
                  transform: "translateY(-250px) translateX(100px)",
                }}
              >
                <div className="bg-white p-6 rounded-2xl shadow-md w-[250px] flex flex-row content-center items-center text-left gap-4">
                  <div className="text-3xl">🚨</div>
                  <div>
                    <div className="text-sm text-gray-500">Darurat!</div>
                    <div className="text-md">
                      <b>Wahyudi</b> meminta bantuan
                    </div>
                  </div>
                </div>
              </div>
            </Parallax>
          </div>

          <div className="inline-flex items-center bg-white/70 px-4 py-1 rounded-full mb-6 text-sm shadow-sm">
            <span className="mr-3">⚡</span>
            <span>Lebih Cepat, Transparan, Terpercaya</span>
          </div>

          <h1
            className="text-3xl sm:text-4xl md:text-[5rem] font-bold leading-tight max-w-4xl text-[--pd]"
            style={{ "--pd": COLORS.primary }}
          >
            Aplikasi RT Digital
          </h1>

          <p className="mt-4 sm:mt-6 text-base sm:text-lg md:text-xl text-gray-700 max-w-2xl px-2">
            Ciptakan lingkungan yang transparan, tertib, &amp; saling terhubung
            dengan satu aplikasi. Mulai dari iuran, laporan, hingga komunikasi
            warga, semua jadi sederhana.
          </p>

          <div className="mt-6 sm:mt-8 flex flex-col sm:flex-row gap-3 sm:gap-4 w-full sm:w-auto px-4 sm:px-0">
            <button
              onClick={() => setOpenDownload(true)}
              className="bg-[--p] text-white px-6 py-3 rounded-full font-semibold shadow-lg hover:brightness-95 transition w-full sm:w-auto"
              style={{ ["--p"]: COLORS.primary }}
            >
              Download Smart ERTE
            </button>
          </div>

          {/* Mockup phone centered and overlapping bottom */}
          <div className="hero-17-mockup-image-holder-2">
            <div className="hero-mockup-main-holder">
              <img
                src={HandMockup}
                alt="Smart ERTE mockup"
                className="w-full h-auto rounded-3xl block relative z-10"
              />
              <div className="main-image-parent">
                <div className="main-app-image-holder-2">
                  <img
                    src={Mockup}
                    alt="Smart ERTE mockup"
                    className="w-full h-auto rounded-3xl block"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <DownloadModal
        open={openDownload}
        onClose={() => setOpenDownload(false)}
      />
    </>
  );
}
