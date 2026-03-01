import React from "react";
import { Link } from "react-router-dom";

import {
  FaInstagram,
  FaFacebookF,
  FaLinkedinIn,
  FaWhatsapp,
  FaEnvelope,
  FaMapPin,
} from "react-icons/fa";

const LogoFooter = "/logo-footer.svg";
const BtnAppStore = "/button_appstore.png";
const BtnPlayStore = "/button_playstore.png";

const socialLinks = [
  {
    icon: FaInstagram,
    href: "https://www.instagram.com/smarterte",
    label: "Instagram",
  },
  {
    icon: FaFacebookF,
    href: "https://www.facebook.com/smarterte",
    label: "Facebook",
  },
  {
    icon: FaLinkedinIn,
    href: "https://www.linkedin.com/company/smart-erte",
    label: "LinkedIn",
  },
  {
    icon: FaWhatsapp,
    href: "https://wa.me/6281234567890",
    label: "WhatsApp",
  },
];

const COLORS = {
  primary: "#1f8a71",
  background: "#111827",
};

export default function Footer() {
  return (
    <footer
      className="relative z-1 bg-[--p] text-gray-300"
      style={{ "--p": COLORS.background }}
    >
      <div className="w-full mx-auto py-12 sm:py-20 pb-6 sm:pb-8">
        <div className="max-w-6xl px-4 sm:px-6 mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 sm:gap-10">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <img src={LogoFooter} alt="Smart ERTE" className="w-36" />
            </div>
            <div className="mt-5 space-y-2 text-sm text-gray-400">
              <div className="flex flex-col gap-2">
                <div className="w-[100px] shrink-0 flex items-center gap-2">
                  <FaMapPin className="text-gray-300" />
                  <span className="font-medium text-gray-300">Alamat:</span>
                </div>
                <span>
                  Graha Gading Serpong, Blok B No.2
                  <br />
                  Dasana Indah, Bojong Nangka, Kelapa Dua Kab. Tangerang, Banten
                  - Indonesia
                </span>
              </div>

              <div className="flex gap-2">
                <div className="w-[100px] shrink-0 flex items-center gap-2">
                  <FaEnvelope className="text-gray-300" />
                  <span className="font-medium text-gray-300">Email:</span>{" "}
                </div>
                <a
                  href="mailto:admin@erte.co.id"
                  className="hover:text-white transition"
                >
                  admin@erte.co.id
                </a>
              </div>

              <div className="flex gap-2">
                <div className="w-[100px] shrink-0 flex items-center gap-2">
                  <FaWhatsapp className="text-gray-300" />
                  <span className="font-medium text-gray-300">
                    WhatsApp:
                  </span>{" "}
                </div>
                <a
                  href="https://wa.me/6287859730236"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition"
                >
                  +62 878-5873-0236
                </a>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              {socialLinks.map(({ icon: Icon, href, label }, i) => (
                <a
                  key={i}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="w-10 h-10 rounded-full bg-white/10 hover:bg-green-600 transition flex items-center justify-center text-white"
                >
                  <Icon />
                </a>
              ))}
            </div>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">Dukungan</h4>
            <ul className="space-y-3 text-sm">
              <li>
                <Link
                  to="/tentang-kami"
                  className="hover:text-white transition"
                >
                  Tentang Kami
                </Link>
              </li>

              <li>
                <Link
                  to="/pusat-bantuan"
                  className="hover:text-white transition"
                >
                  Pusat Bantuan
                </Link>
              </li>

              <li>
                <Link
                  to="/syarat-ketentuan"
                  className="hover:text-white transition"
                >
                  Syarat & Ketentuan
                </Link>
              </li>

              <li>
                <Link
                  to="/kebijakan-privasi"
                  className="hover:text-white transition"
                >
                  Kebijakan Privasi
                </Link>
              </li>

              <li>
                <Link
                  to="/hubungi-kami"
                  className="hover:text-white transition"
                >
                  Hubungi Kami
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">Download Aplikasi</h4>
            <p className="text-sm text-gray-400 mb-5">
              Tersedia untuk Android dan iOS. Kelola lingkungan dari genggaman.
            </p>

            <div className="flex flex-col sm:flex-row gap-3">
              <a
                href="https://play.google.com/store/apps/details?id=asia.sct.erte"
                target="_blank"
                className=""
              >
                <img
                  src={BtnAppStore}
                  alt="App Store"
                  className="w-32 sm:w-36"
                />
              </a>
              <a
                href="https://play.google.com/store/apps/details?id=asia.sct.erte"
                target="_blank"
                className=""
              >
                <img
                  src={BtnPlayStore}
                  alt="Play Store"
                  className="w-32 sm:w-36"
                />
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 mt-10 sm:mt-14 pt-6 text-center text-xs sm:text-sm text-gray-500 px-4 sm:px-6">
          © {new Date().getFullYear()} PT Smart Creative Technology. Dibuat
          dengan ❤️ untuk Indonesia.
        </div>
      </div>
    </footer>
  );
}
