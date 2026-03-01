import React, { useEffect, useRef, useState } from "react";
import { Parallax } from "react-scroll-parallax";

const PaymentBCA = "/payment/bca.svg";
const PaymentBNI = "/payment/bni.svg";
const PaymentCIMB = "/payment/cimb-niaga.svg";
const PaymentBRI = "/payment/bri.svg";
const PaymentMAYBANK = "/payment/maybank.svg";
const PaymentMandiri = "/payment/mandiri.svg";
const PaymentPermata = "/payment/permata.svg.png";
const PaymentBSI = "/payment/bsi.svg.png";
const PaymentQRIS = "/payment/qris.svg";

const COLORS = {
  primary: "#1f8a71",
  background: "#F5FAF8",
};

export default function Payments() {
  const titleRef = useRef(null);
  const [progress, setProgress] = useState(0);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const checkViewport = () => {
      setIsDesktop(window.innerWidth >= 768);
    };

    checkViewport();
    window.addEventListener("resize", checkViewport);

    return () => window.removeEventListener("resize", checkViewport);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      if (!titleRef.current) return;

      const rect = titleRef.current.getBoundingClientRect();
      const windowHeight = window.innerHeight;

      let p = 1 - rect.top / windowHeight;
      p = Math.min(1, Math.max(0, p));

      setProgress(p);
    };

    window.addEventListener("scroll", handleScroll);
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const text =
    "PEMBAYARAN IURAN JADI LEBIH MUDAH DENGAN DUKUNGAN QRIS & VIRTUAL ACCOUNT OTOMATIS. SEMUA TERCATAT REAL-TIME DAN AMAN.";

  const words = text.split(" ");

  const LogoGrid = () => (
    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-4 justify-center opacity-95">
      {[
        PaymentBCA,
        PaymentBRI,
        PaymentBNI,
        PaymentQRIS,
        PaymentMandiri,
        PaymentBSI,
        PaymentCIMB,
        PaymentMAYBANK,
        PaymentPermata,
      ].map((logo, index) => (
        <div
          key={index}
          className="w-[100%] h-[100%] p-3 bg-white rounded-xl shadow flex items-center justify-center"
        >
          <img src={logo} className="h-auto w-full" />
        </div>
      ))}
    </div>
  );

  return (
    <section
      id="pembayaran"
      className="relative z-1 w-full min-h-[400px] md:h-[400px] bg-[color:var(--bg)] py-8 md:py-20 overflow-hidden"
      style={{ "--bg": COLORS.background }}
    >
      <div className="w-full mx-auto px-4 sm:px-6 text-center">
        <h2
          ref={titleRef}
          className="text-xl sm:text-3xl md:text-5xl max-w-5xl uppercase mx-auto mb-6 sm:mb-8 flex flex-wrap justify-center mt-0 md:mt-24 relative z-[2] leading-relaxed"
        >
          {words.map((word, i) => {
            const active = progress > i / words.length;
            const highlight = ["QRIS", "&", "VIRTUAL", "ACCOUNT"].includes(
              word,
            );

            return (
              <span
                key={i}
                className="transition-colors duration-300"
                style={{
                  color: active
                    ? highlight
                      ? "#fc7401"
                      : COLORS.primary
                    : "#1F2937",
                }}
              >
                {word}&nbsp;
              </span>
            );
          })}
        </h2>

        <p className="text-lg md:text-xl text-gray-700 text-center mb-10 md:mb-20 relative z-[2]">
          Biaya admin mulai dari Rp 2.500 per transaksi
        </p>
        <div className="w-full h-full absolute bg-gradient-to-b from-transparent to-white top-0 left-0 right-0 z-[0] md:z-[1]"></div>
        {isDesktop ? (
          <Parallax
            rotate={[90, -90]}
            className="absolute top-[50px] left-0 right-0 z-[0]"
          >
            <div className="logo-arc grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-6 items-center justify-center opacity-90">
              <div className="logo block aspect-square max-w-[120px] bg-white rounded-xl overflow-hidden shadow flex items-center justify-center p-2 -translate-y-[0em] -translate-x-[0em] -rotate-[90deg]">
                <img src={PaymentBCA} className="h-8 mx-auto" />
              </div>
              <div className="logo block aspect-square max-w-[120px] bg-white rounded-xl overflow-hidden shadow flex items-center justify-center p-2 -translate-y-[15.5em] -translate-x-[-3em] -rotate-[60deg]">
                <img src={PaymentBRI} className="h-8 mx-auto" />
              </div>
              <div className="logo block aspect-square max-w-[120px] bg-white rounded-xl overflow-hidden shadow flex items-center justify-center p-2 -translate-y-[31.5em] -translate-x-[-28em] -rotate-[4deg]">
                <img src={PaymentBNI} className="h-8 mx-auto" />
              </div>
              <div className="logo block aspect-square max-w-[120px] bg-white rounded-xl overflow-hidden shadow flex items-center justify-center p-2 -translate-y-[8em] -translate-x-[-.5em] -rotate-[80deg]">
                <img src={PaymentQRIS} className="h-8 mx-auto" />
              </div>
              <div className="logo block aspect-square max-w-[120px] bg-white rounded-xl overflow-hidden shadow flex items-center justify-center p-2 -translate-y-[22em] -translate-x-[-7.5em] -rotate-[49deg]">
                <img src={PaymentMandiri} className="h-8 mx-auto" />
              </div>
              <div className="logo block aspect-square max-w-[120px] bg-white rounded-xl overflow-hidden shadow flex items-center justify-center p-2 -translate-y-[27.5em] -translate-x-[-13em] -rotate-[33deg]">
                <img src={PaymentBSI} className="h-8 mx-auto" />
              </div>
              <div className="logo block aspect-square max-w-[120px] bg-white rounded-xl overflow-hidden shadow flex items-center justify-center p-2 -translate-y-[30.5em] -translate-x-[-20em] -rotate-[18deg]">
                <img src={PaymentCIMB} className="h-8 mx-auto" />
              </div>
              <div className="logo block aspect-square max-w-[120px] bg-white rounded-xl overflow-hidden shadow flex items-center justify-center p-2 -translate-y-[30.5em] -translate-x-[-36em] -rotate-[-10deg]">
                <img src={PaymentMAYBANK} className="h-8 mx-auto" />
              </div>
              <div className="logo block aspect-square max-w-[120px] bg-white rounded-xl overflow-hidden shadow flex items-center justify-center p-2 -translate-y-[-7em] -translate-x-[-2em] -rotate-[120deg]">
                <img src={PaymentPermata} className="h-8 mx-auto" />
              </div>
            </div>
          </Parallax>
        ) : (
          <div className="flex justify-center">
            <LogoGrid />
          </div>
        )}
      </div>
    </section>
  );
}
