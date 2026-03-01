import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { HiMenu, HiX } from "react-icons/hi";

import DownloadModal from "@/components/Modal/DownloadModal";
import LoginQRModal from "@/components/Modal/LoginQRModal";

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [openDownload, setOpenDownload] = useState(false);
  const [openLoginQR, setOpenLoginQR] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  const toggleMenu = () => setMenuOpen(!menuOpen);

  const goToSection = (id) => {
    setMenuOpen(false);

    if (location.pathname !== "/") {
      sessionStorage.setItem("scrollTo", id);
      navigate("/");
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <>
      {/* HEADER */}
      <header className="fixed top-3 sm:top-6 left-1/2 -translate-x-1/2 w-[95%] sm:w-[92%] md:w-[85%] lg:w-[80%] bg-white backdrop-blur-lg rounded-full shadow-lg px-4 sm:px-6 lg:px-8 py-2.5 sm:py-3 z-50 flex items-center justify-between">
        {/* DESKTOP NAV */}
        <nav className="hidden md:flex items-center gap-4 lg:gap-6">
          <Link
            to="/"
            className="text-gray-600 hover:text-primary font-medium text-sm lg:text-base transition-colors"
          >
            Beranda
          </Link>
          <button
            onClick={() => goToSection("fitur")}
            className="text-gray-600 hover:text-primary font-medium text-sm lg:text-base transition-colors"
          >
            Fitur
          </button>
          <button
            onClick={() => goToSection("harga")}
            className="text-gray-600 hover:text-primary font-medium text-sm lg:text-base transition-colors"
          >
            Harga
          </button>
          <button
            onClick={() => goToSection("testimoni")}
            className="text-gray-600 hover:text-primary font-medium text-sm lg:text-base transition-colors"
          >
            Testimoni
          </button>
          <button
            onClick={() => goToSection("faq")}
            className="text-gray-600 hover:text-primary font-medium text-sm lg:text-base transition-colors"
          >
            FAQ
          </button>
        </nav>

        {/* LOGO */}
        <Link
          to="/"
          className="absolute left-0 right-0 flex items-center justify-center pointer-events-none"
        >
          <img
            src="/logo.svg"
            alt="Smart ERTE"
            className="pointer-events-auto h-8 sm:h-10 cursor-pointer"
          />
        </Link>

        {/* DESKTOP CTA */}
        <div className="flex items-center gap-2 lg:gap-3">
          <button
            onClick={() => setOpenDownload(true)}
            className="hidden md:inline-block border-2 border-primary text-primary px-4 lg:px-5 py-2 text-sm rounded-full font-semibold hover:bg-primary/10 transition"
          >
            Download
          </button>

          <button
            onClick={() => setOpenLoginQR(true)}
            className="hidden md:inline-block bg-primary text-white text-sm px-5 lg:px-6 py-2 rounded-full font-semibold hover:bg-primary/90 transition"
          >
            Masuk
          </button>

          {/* MOBILE MENU BUTTON */}
          <button
            className="md:hidden text-primary text-2xl"
            onClick={toggleMenu}
          >
            {menuOpen ? <HiX /> : <HiMenu />}
          </button>
        </div>
      </header>

      {/* MOBILE MENU */}
      <div
        className={`fixed top-0 right-0 h-full w-64 bg-white shadow-xl p-6 z-[60] transition-transform duration-300 ${
          menuOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <nav className="flex flex-col gap-6 mt-12 text-gray-700 font-semibold text-center text-lg">
          <Link to="/" onClick={() => setMenuOpen(false)}>
            Beranda
          </Link>

          <button onClick={() => goToSection("fitur")}>Fitur</button>
          <button onClick={() => goToSection("harga")}>Harga</button>
          <button onClick={() => goToSection("testimoni")}>Testimoni</button>
          <button onClick={() => goToSection("faq")}>FAQ</button>

          <button
            onClick={() => setOpenDownload(true)}
            className="mt-6 border border-primary text-primary px-4 py-2 rounded-full"
          >
            Download
          </button>

          <button
            onClick={() => setOpenLoginQR(true)}
            className="bg-primary text-white px-4 py-2 rounded-full"
          >
            Masuk
          </button>
        </nav>
      </div>

      {/* BACKDROP */}
      {menuOpen && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 md:hidden"
          onClick={toggleMenu}
        />
      )}

      {/* MODALS */}
      <DownloadModal
        open={openDownload}
        onClose={() => setOpenDownload(false)}
      />
      <LoginQRModal open={openLoginQR} onClose={() => setOpenLoginQR(false)} />
    </>
  );
}
