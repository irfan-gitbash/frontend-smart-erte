import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

const CANVAS = { width: 1600, height: 800 };
const SAFE_ZONE = { x: 800, y: 400, radius: 220 };

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

const COLORS = {
  primary: "#1f8a71",
};

export default function CommunityNetworkSection() {
  const ref = useRef(null);

  const initialNodes = [
    // AVATARS (lebih menyebar)
    { id: 1, type: "avatar", x: 120, y: 120, size: 46, speed: 0.02 },
    { id: 2, type: "avatar", x: 320, y: 420, size: 38, speed: 0.015 },
    { id: 3, type: "avatar", x: 560, y: 140, size: 42, speed: 0.018 },
    { id: 4, type: "avatar", x: 980, y: 180, size: 50, speed: 0.017 },
    { id: 5, type: "avatar", x: 1280, y: 120, size: 36, speed: 0.014 },
    { id: 6, type: "avatar", x: 1320, y: 520, size: 44, speed: 0.02 },
    { id: 7, type: "avatar", x: 420, y: 660, size: 40, speed: 0.016 },
    { id: 8, type: "avatar", x: 980, y: 680, size: 48, speed: 0.019 },

    // SOLID COMMUNITY NODES (lebih banyak & lebar)
    { id: 9, type: "solid", x: 240, y: 240, size: 18, speed: 0.03 },
    { id: 10, type: "solid", x: 420, y: 300, size: 22, speed: 0.028 },
    { id: 11, type: "solid", x: 640, y: 260, size: 16, speed: 0.032 },
    { id: 12, type: "solid", x: 1180, y: 340, size: 20, speed: 0.027 },
    { id: 13, type: "solid", x: 1040, y: 520, size: 14, speed: 0.035 },
    { id: 14, type: "solid", x: 360, y: 520, size: 18, speed: 0.03 },
    { id: 15, type: "solid", x: 740, y: 720, size: 16, speed: 0.034 },
  ];

  const edges = [
    [1, 2],
    [2, 3],
    [3, 4],
    [4, 5],
    [5, 6],
    [6, 7],
    [7, 8],
    [8, 1],
    [2, 6],
    [3, 7],
    [4, 8],

    [9, 2],
    [10, 3],
    [11, 4],
    [12, 6],
    [13, 7],
    [14, 8],
    [15, 7],
  ];

  const [nodes, setNodes] = useState(initialNodes);

  useEffect(() => {
    const move = (e) => {
      const r = ref.current.getBoundingClientRect();
      const mx = e.clientX - r.left;
      const my = e.clientY - r.top;

      setNodes((prev) =>
        prev.map((n) => {
          let dx = (mx - n.x) * n.speed;
          let dy = (my - n.y) * n.speed;

          // jaga agar tidak masuk safe zone tengah
          const distCenter = Math.hypot(
            n.x + dx - SAFE_ZONE.x,
            n.y + dy - SAFE_ZONE.y,
          );

          if (distCenter < SAFE_ZONE.radius) {
            dx *= -0.4;
            dy *= -0.4;
          }

          return {
            ...n,
            ox: clamp(dx, -30, 30),
            oy: clamp(dy, -30, 30),
          };
        }),
      );
    };

    window.addEventListener("mousemove", move);
    return () => window.removeEventListener("mousemove", move);
  }, []);

  return (
    <section
      ref={ref}
      className="relative w-full z-[3] min-h-[400px] sm:min-h-[500px] md:min-h-[720px] bg-white overflow-hidden"
    >
      {/* CENTER CONTENT */}
      <div className="absolute z-[10] inset-0 flex items-center justify-center pointer-events-none">
        <div className="max-w-xl text-center px-4 sm:px-6 relative z-10 pointer-events-auto">
          <h2
            className="text-2xl sm:text-4xl md:text-5xl font-bold text-gray-800"
            style={{ "--pd": COLORS.primary }}
          >
            Ribuan RT.
            <br />
            Satu Ekosistem.
          </h2>
          <p className="mt-3 sm:mt-4 text-gray-700 text-base sm:text-lg">
            Smart ERTE menghubungkan pengurus RT, warga, dan pengelola
            lingkungan dalam satu jaringan digital yang hidup dan terus
            berkembang.
          </p>
          <a
            href="#"
            className="mt-4 sm:mt-6 inline-block px-5 sm:px-6 py-2.5 sm:py-3 bg-[--btn] hover:bg-[#15755c] text-white text-base sm:text-lg font-semibold rounded-full"
            style={{ "--btn": COLORS.primary }}
          >
            Gabung Komunitas Sekarang
          </a>
        </div>
      </div>
      <svg
        viewBox={`0 0 ${CANVAS.width} ${CANVAS.height}`}
        className="w-full h-[400px] sm:h-[500px] md:h-[720px] relative z-[2] scale-[2] sm:scale-[2.5] md:scale-[1.3]"
      >
        {/* LINES */}
        {edges.map(([a, b], i) => {
          const A = nodes.find((n) => n.id === a);
          const B = nodes.find((n) => n.id === b);
          return (
            <line
              key={i}
              x1={A.x + (A.ox || 0)}
              y1={A.y + (A.oy || 0)}
              x2={B.x + (B.ox || 0)}
              y2={B.y + (B.oy || 0)}
              stroke="#1f8a71"
              strokeOpacity="0.25"
              strokeWidth="1"
            />
          );
        })}

        {/* NODES */}
        {nodes.map((n) => (
          <motion.g
            key={n.id}
            animate={{ x: n.ox || 0, y: n.oy || 0 }}
            transition={{ type: "spring", stiffness: 30, damping: 20 }}
          >
            {n.type === "avatar" ? (
              <>
                <circle cx={n.x} cy={n.y} r={n.size / 2 + 2} fill="#fff" />
                <image
                  href={`https://i.pravatar.cc/100?img=${n.id + 10}`}
                  x={n.x - n.size / 2}
                  y={n.y - n.size / 2}
                  width={n.size}
                  height={n.size}
                  clipPath="circle(50%)"
                />
              </>
            ) : (
              <motion.circle
                cx={n.x}
                cy={n.y}
                r={n.size / 2}
                fill="#1f8a71"
                fillOpacity="1"
                animate={{ scale: [1, 1.3, 1] }}
                transition={{
                  duration: 5 + Math.random() * 3,
                  repeat: Infinity,
                }}
              />
            )}
          </motion.g>
        ))}
      </svg>
    </section>
  );
}
