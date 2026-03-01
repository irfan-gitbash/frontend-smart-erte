import React, { useEffect, useRef, useState } from "react";

const IMPACTS = [
  {
    value: 500,
    suffix: "+",
    title: "RT Terdaftar",
    desc: "Digunakan oleh RT di berbagai wilayah Indonesia untuk pengelolaan lingkungan yang lebih rapi.",
  },
  {
    value: 50000,
    suffix: "+",
    title: "Warga Terlayani",
    desc: "Membantu warga dalam pembayaran iuran, komunikasi, dan akses informasi RT.",
  },
  {
    value: 30000,
    suffix: "+",
    title: "Transaksi per Bulan",
    desc: "Pembayaran iuran dan donasi tercatat otomatis dan transparan.",
  },
  {
    value: 99,
    suffix: "%",
    title: "Pembayaran Tepat Waktu",
    desc: "Sistem pengingat otomatis meningkatkan kepatuhan pembayaran warga.",
  },
];

function CountUp({ end, suffix = "" }) {
  const ref = useRef(null);
  const [value, setValue] = useState(0);
  const started = useRef(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          animate();
        }
      },
      { threshold: 0.4 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const animate = () => {
    const duration = 1200;
    const startTime = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      setValue(Math.floor(progress * end));
      if (progress < 1) requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
  };

  return (
    <span ref={ref}>
      {value.toLocaleString()}
      {suffix}
    </span>
  );
}

const COLORS = {
  primary: "#3F7A5E",
  primaryLight: "#c0dc39",
  background: "#F5FAF8",
};

export default function ImpactSection() {
  return (
    <section className="py-24 bg-[--bg]" style={{'--bg':COLORS.background}}>
      <div className="max-w-6xl mx-auto px-6">

        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl md:text-5xl font-bold text-gray-900">
            Dampak Smart ERTE
          </h2>
          <p className="mt-4 text-lg text-gray-600">
            Smart ERTE membantu ribuan lingkungan RT bertransformasi secara
            digital, menciptakan pengelolaan yang lebih transparan dan efisien.
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {IMPACTS.map((item, i) => (
            <div
              key={i}
              className="bg-white rounded-2xl p-6 md:p-8 shadow-md hover:shadow-xl transition-all duration-300"
            >
              <div className="text-3xl md:text-4xl font-extrabold text-primary">
                <CountUp end={item.value} suffix={item.suffix} />
              </div>

              <h4 className="mt-2 font-semibold text-gray-900">
                {item.title}
              </h4>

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
