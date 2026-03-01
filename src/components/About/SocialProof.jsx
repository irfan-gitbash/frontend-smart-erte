import React from "react";
import { FaGooglePlay, FaApple, FaStar } from "react-icons/fa";

const RATINGS = [
  {
    store: "Google Play",
    rating: "4.9",
    reviews: "12.000+ ulasan",
    icon: FaGooglePlay,
    color: "#34A853",
  },
  {
    store: "App Store",
    rating: "4.8",
    reviews: "8.500+ ulasan",
    icon: FaApple,
    color: "#000000",
  },
];

const COLORS = {
  primary: "#3F7A5E",
  primaryLight: "#c0dc39",
  background: "#F5FAF8",
};

export default function SocialProof() {
  return (
    <section className="py-20 bg-[--bg]" style={{'--bg':COLORS.background}}>
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-14">
            <h2 className="text-3xl md:text-5xl font-bold text-gray-900">Dipercaya Ribuan Warga</h2>
            <p className="mt-4 text-gray-600 text-lg">Rating tinggi dari pengguna nyata di Play Store & App Store.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {RATINGS.map((item, i) => {
                const Icon = item.icon;
                return (
                <div
                    key={i}
                    className="group relative text-center bg-white rounded-3xl p-8 shadow-md hover:shadow-xl transition-all duration-300"
                >
                    <div
                        className="w-14 h-14 mx-auto rounded-2xl flex items-center justify-center mb-6"
                        style={{ backgroundColor: `${item.color}10` }}
                        >
                        <Icon size={28} color={item.color} />
                    </div>
                    <div className="flex items-center justify-center gap-3 mb-2">
                        <span className="text-5xl font-extrabold text-gray-900">
                            {item.rating}
                        </span>
                        <div className="flex gap-1 text-yellow-400">
                            {Array.from({ length: 5 }).map((_, idx) => (
                            <FaStar key={idx} />
                            ))}
                        </div>
                    </div>
                    <p className="text-gray-600">{item.reviews}</p>
                    <div className="mt-4 text-sm font-semibold text-gray-500">
                        {item.store}
                    </div>
                </div>
                );
            })}
        </div>
      </div>
    </section>
  );
}
