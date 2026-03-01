import React, { useEffect, useRef, useState } from "react";

const milestones = [
  { year: "2022", text: "Founder mengalami langsung kendala pengelolaan RT" },
  { year: "2022", text: "Founder melakukan pencatatan melalui google spreedsheet" },
  { year: "2023", text: "Founder mencoba membuat konsep dashboard RT" },
  { year: "2024", text: "Menemukan angel investor yang satu visi" },
  { year: "2024", text: "Mulai merealisasikan konsep RT digital" },
  { year: "2024", text: "Diawali dengan nama SMART (Sosial Manajemen Ruang Tinggal)" },
  { year: "2024", text: "Pengembangan aplikasi SMART dimulai" },
  { year: "2025", text: "Perubahan brand menjadi ERTE (Ekosistem Ruang Tinggal Elektronik)" },
  { year: "2025", text: "Pembentukan PT. Smart Creative Technology" },
  { year: "2025", text: "Penyesuaian merek dagang menjadi Smart ERTE" },
  { year: "2025", text: "Rilis versi 1.0 di Playstore" },
  { year: "2025", text: "Integrasi dengan sistem pembayaran QRIS dan Virtual Account" },
  { year: "2025", text: "Rilis MVP versi 1.7 di Playstore" },
  { year: "2025", text: "Berhasil mendapatkan transaksi pertama dari pengguna" },
  { year: "2026", text: "Smart ERTE berkomitmen untuk terus berkembang" },
];

export default function MilestoneHorizontalScroll() {
  const sectionRef = useRef(null);
  const trackRef = useRef(null);
  const [lockScroll, setLockScroll] = useState(false);

  // 1️⃣ Detect ketika section aktif
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setLockScroll(entry.isIntersecting);
      },
      { threshold: 0.6 }
    );

    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  // 2️⃣ Wheel hijacking (INI KUNCI UTAMA)
  useEffect(() => {
    const onWheel = (e) => {
      if (!lockScroll) return;

      const track = trackRef.current;
      if (!track) return;

      const maxScroll = track.scrollWidth - track.clientWidth;

      const next = track.scrollLeft + e.deltaY;

      // Selama masih bisa scroll X → LOCK Y
      if (next > 0 && next < maxScroll) {
        e.preventDefault();
        track.scrollLeft += e.deltaY;
      }
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    return () => window.removeEventListener("wheel", onWheel);
  }, [lockScroll]);

  return (
    <>

      <section ref={sectionRef} className="relative py-20 bg-white overflow-hidden">
        <div className="sticky top-0 flex flex-col justify-center">
          <h2 className="text-5xl font-bold text-center mb-20">
            Milestone
          </h2>

          <div ref={trackRef} className="relative px-32 flex overflow-hidden">
            {milestones.map((m, i) => (
              <div key={i} className="line-milestone">
                <div className="text-lg font-semibold mb-3">{m.year}</div>
                <div className="w-6 h-6 rounded-full border-[5px] border-orange-500 bg-white mb-4 relative z-10" />
                <p className="text-sm text-gray-600 leading-relaxed">{m.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
