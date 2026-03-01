import React from "react";

const FiturWarga = "/fitur-warga.png";
const FiturIuran = "/fitur-iuran.png";
const FiturPanic = "/fitur-panic.png";
const FiturBerita = "/fitur-berita.png";
const FiturNomor = "/fitur-nomor.png";

const COLORS = {
  primary: "#1f8a71",
  primaryLight: "#c0dc39",
  background: "#F5FAF8",
  textDark: "#0F1724",
};

export default function Features() {
  return (
    <section
      id="fitur"
      className="relative z-1 mx-auto py-12 sm:py-20 bg-[color:var(--bg)] overflow-x-hidden"
      style={{ "--bg": COLORS.background }}
    >
      <div className="w-full md:max-w-6xl mx-auto px-4 sm:px-6">
        <h2
          className="text-2xl sm:text-4xl md:text-5xl font-bold text-gray-800 text-center mb-2"
          style={{ ["--pd"]: COLORS.primary }}
        >
          Solusi Komunitas Modern
        </h2>
        <p className="text-base sm:text-lg md:text-xl text-gray-700 text-center mb-6 sm:mb-8 px-2">
          Satu aplikasi untuk kebutuhan warga masa kini.
        </p>
        <div className="w-full mx-auto grid grid-row-2 gap-4 sm:gap-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-4 sm:gap-6">
            <div className="relative h-[280px] sm:max-h-[320px] sm:col-span-1 md:col-span-4 bg-white rounded-2xl shadow overflow-hidden">
              <div className="aspect-square w-full bg-white rounded-xl overflow-hidden">
                <img
                  src={FiturWarga}
                  alt="Smart ERTE mockup"
                  className="w-full h-auto object-cover"
                />
              </div>
              <div className="w-full absolute bottom-0 bg-gradient-to-t from-white p-4 sm:p-8">
                <h3 className="text-lg sm:text-xl font-semibold mb-1 sm:mb-2">
                  Manajemen Data Warga
                </h3>
                <p className="text-sm sm:text-md text-gray-600">
                  Mengelola data KK, penduduk, dan status domisili dengan mudah.
                </p>
              </div>
            </div>
            <div className="relative h-[280px] sm:max-h-[320px] sm:col-span-1 md:col-span-4 bg-white rounded-2xl shadow overflow-hidden">
              <div className="aspect-square w-full bg-white rounded-xl overflow-hidden">
                <img
                  src={FiturIuran}
                  alt="Smart ERTE mockup"
                  className="w-full h-auto object-cover"
                />
              </div>
              <div className="w-full absolute bottom-0 bg-gradient-to-t from-white p-4 sm:p-8">
                <h3 className="text-lg sm:text-xl font-semibold mb-1 sm:mb-2">
                  Pembayaran Iuran Rutin
                </h3>
                <p className="text-sm sm:text-md text-gray-600">
                  Pembayaran online otomatis tercatat dan transparan
                </p>
              </div>
            </div>
            <div className="relative h-[280px] sm:max-h-[320px] sm:col-span-1 md:col-span-4 bg-white rounded-2xl shadow overflow-hidden">
              <div className="aspect-square w-full bg-white rounded-xl overflow-hidden">
                <img
                  src={FiturBerita}
                  alt="Smart ERTE mockup"
                  className="w-full h-auto object-cover"
                />
              </div>
              <div className="w-full absolute bottom-0 bg-gradient-to-t from-white p-4 sm:p-8">
                <h3 className="text-lg sm:text-xl font-semibold mb-1 sm:mb-2">
                  Info Berita & Kegiatan
                </h3>
                <p className="text-sm sm:text-md text-gray-600">
                  Update informasi lingkungan langsung dari aplikasi.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-4 sm:gap-6">
            <div className="relative h-[280px] sm:max-h-[320px] sm:col-span-2 md:col-span-8 bg-white rounded-2xl shadow overflow-hidden">
              <div className="aspect-square w-full bg-white rounded-xl overflow-hidden">
                <img
                  src={FiturPanic}
                  alt="Smart ERTE mockup"
                  className="w-full h-auto object-cover"
                />
              </div>
              <div className="max-w-[320px] absolute bottom-0 bg-gradient-to-t from-white p-4 sm:p-8">
                <h3 className="text-lg sm:text-xl font-semibold mb-1 sm:mb-2">
                  Panic Button
                </h3>
                <p className="text-sm sm:text-md text-gray-600">
                  Fitur darurat untuk menghubungi petugas keamanan atau RT/RW
                  secara instan.
                </p>
              </div>
            </div>
            <div className="relative h-[280px] sm:max-h-[320px] sm:col-span-2 md:col-span-4 bg-white rounded-2xl shadow overflow-hidden">
              <div className="aspect-square w-full bg-white rounded-xl overflow-hidden">
                <img
                  src={FiturNomor}
                  alt="Smart ERTE mockup"
                  className="w-full h-auto object-cover"
                />
              </div>
              <div className="w-full absolute bottom-0 bg-gradient-to-t from-white p-4 sm:p-8">
                <h3 className="text-lg sm:text-xl font-semibold mb-1 sm:mb-2">
                  Nomor Penting Warga
                </h3>
                <p className="text-sm sm:text-md text-gray-600">
                  Akses cepat ke nomor darurat, ketua RT/RW, satpam, dan layanan
                  umum.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
