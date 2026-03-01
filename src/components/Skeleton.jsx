import React from "react";

export default function SectionSkeleton({ height = 420 }) {
  return (
    <div
      className="w-full flex items-center justify-center px-6"
      style={{ minHeight: height }}
    >
      <div className="w-full max-w-6xl bg-white rounded-3xl shadow-xl p-8 overflow-hidden">
        {/* shimmer */}
        <div className="relative">
          <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-gray-200/60 to-transparent" />

          {/* Title */}
          <div className="h-6 w-1/3 bg-gray-200 rounded mb-6" />

          {/* Paragraph */}
          <div className="space-y-3 mb-8">
            <div className="h-4 w-full bg-gray-200 rounded" />
            <div className="h-4 w-5/6 bg-gray-200 rounded" />
            <div className="h-4 w-4/6 bg-gray-200 rounded" />
          </div>

          {/* Cards */}
          <div className="grid md:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-40 bg-gray-200 rounded-2xl" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
