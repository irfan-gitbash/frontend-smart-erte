"use client";

import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ParallaxProvider } from "react-scroll-parallax";
import ScrollToTop from "@/components/ScrollToTop";
import LandingPage from "@/app/LandingPage";
import About from "@/app/About";
import Privacy from "@/app/Privacy";
import Terms from "@/app/Terms";
import Contact from "@/app/Contact";
import Help from "@/app/Help";

export default function AppRouter() {
  return (
    <BrowserRouter>
      <ParallaxProvider>
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/tentang-kami" element={<About />} />
          <Route path="/kebijakan-privasi" element={<Privacy />} />
          <Route path="/syarat-ketentuan" element={<Terms />} />
          <Route path="/hubungi-kami" element={<Contact />} />
          <Route path="/pusat-bantuan" element={<Help />} />
        </Routes>
      </ParallaxProvider>
    </BrowserRouter>
  );
}
