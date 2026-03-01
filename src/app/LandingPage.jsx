import React, { useEffect, useState } from "react";

import SplashLoader from "@/components/SplashLoader";
import Header from "@/components/Header";
import Hero from "@/components/Homepage/Hero";
import Features from "@/components/Homepage/Features";
import Payments from "@/components/Homepage/Payments";
import JoinCommunity from "@/components/Homepage/JoinCommunity";
import Step from "@/components/Homepage/Step";
import Pricing from "@/components/Homepage/Pricing";
import Testimonials from "@/components/Homepage/Testimonials";
import FAQ from "@/components/Homepage/FAQ";
import CTA from "@/components/Homepage/CTA";
import Footer from "@/components/Footer";
import ButtonWhatsapp from "@/components/ButtonWhatsapp";

const COLORS = {
  background: "#F5FAF8",
};

export default function LandingPage() {
  // ✅ STATE HARUS PALING ATAS
  const [loading, setLoading] = useState(true);

  // title
  useEffect(() => {
    document.title = "Smart ERTE – Aplikasi RT Digital";
  }, []);

  // splash loader
  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1200);

    return () => clearTimeout(timer);
  }, []);

  // scroll ke section SETELAH splash selesai
  useEffect(() => {
    if (!loading) {
      const target = sessionStorage.getItem("scrollTo");
      if (target) {
        setTimeout(() => {
          document
            .getElementById(target)
            ?.scrollIntoView({ behavior: "smooth" });
          sessionStorage.removeItem("scrollTo");
        }, 100);
      }
    }
  }, [loading]);

  if (loading) {
    return <SplashLoader />;
  }

  return (
    <div
      className="min-h-screen font-sans bg-[color:var(--bg)]"
      style={{ "--bg": COLORS.background }}
    >
      <Header />

      <main>
        <Hero />
        <Features />
        <Payments />
        <JoinCommunity />
        <Step />
        <Pricing />
        <Testimonials />
        <FAQ />
        <CTA />
        <Footer />
      </main>

      <ButtonWhatsapp />
    </div>
  );
}
