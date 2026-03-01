import React, { useEffect, useState } from "react";

import Header from "@/components/Header";
import Footer from "@/components/Footer";

import Hero from "@/components/About/Hero";
import Milestone from "@/components/About/Milestone";
import Vision from "@/components/About/Vision";
import Why from "@/components/About/Why";
import Impact from "@/components/About/Impact";
import SocialProof from "@/components/About/SocialProof";

const COLORS = {
  primary: "#1f8a71",
};

export default function About() {
  useEffect(() => {
    document.title = "Smart ERTE – Aplikasi RT Digital";
  }, []);
  return (
    <>

      <Header />

      <Hero />
      <Milestone />
      <Vision />
      <Why />
      <Impact />
      <SocialProof />

      <Footer />
    </>
  );
}
