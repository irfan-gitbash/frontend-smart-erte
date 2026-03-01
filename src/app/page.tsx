"use client";

import dynamic from "next/dynamic";

const AppContent = dynamic(() => import("@/components/AppRouter"), {
  ssr: false,
});

export default function Page() {
  return <AppContent />;
}
