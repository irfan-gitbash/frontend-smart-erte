import { useEffect } from "react";
import {
  FaSearch,
  FaUser,
  FaUsers,
  FaCreditCard,
  FaCog,
  FaQuestionCircle,
  FaArrowRight,
} from "react-icons/fa";
import { Link } from "react-router-dom";

import Header from "@/components/Header";
import Footer from "@/components/Footer";

const COLORS = {
  primary: "#1f8a71",
  primaryLight: "#c0dc39",
  background: "#F5FAF8",
};

export default function PusatBantuan() {
    useEffect(() => {
        document.title = "Smart ERTE – Pusat Bantuan";
      }, []);
  return (
    <>
    <Header />
    <section className="bg-[--bg] pb-24" style={{'--bg':COLORS.background}}>
        <div className="w-full">
            <div className="bg-primary py-36 pb-12">
                <div className="max-w-6xl px-6 mx-auto text-center">
                    <span className="inline-block mb-4 px-4 py-1 text-sm font-semibold rounded-full bg-primary/10 text-primary">Pusat Bantuan</span>
                    <h1 className="text-4xl md:text-5xl font-bold mb-5 text-white">Ada yang Bisa Kami Bantu?</h1>
                    <p className="text-gray-200 max-w-2xl mx-auto mb-10">Temukan panduan, jawaban, dan solusi seputar penggunaan Smart ERTE.</p>
                </div>
            </div>
            <div className="max-w-6xl px-6 mx-auto mt-[-30px]">
                <div className="relative w-full mx-auto mb-10">
                    <FaSearch className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                    type="text"
                    placeholder="Cari panduan, fitur, atau pertanyaan..."
                    className="w-full pl-12 pr-4 py-4 rounded-full border shadow-sm focus:ring-2 focus:ring-primary focus:outline-none"
                    />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                    <Category
                        icon={<FaUser />}
                        title="Warga"
                        desc="Panduan penggunaan untuk warga"
                        link="/help/warga"
                    />
                    <Category
                        icon={<FaUsers />}
                        title="Pengurus RT"
                        desc="Kelola warga & administrasi"
                    />
                    <Category
                        icon={<FaCreditCard />}
                        title="Pembayaran"
                        desc="Iuran, QRIS, & transaksi"
                    />
                    <Category
                        icon={<FaCog />}
                        title="Pengaturan"
                        desc="Akun & konfigurasi sistem"
                    />
                </div>
                <div className="mb-12">
                    <h2 className="text-3xl font-bold mb-8 text-center">Artikel Populer</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Article title="Cara Membayar Iuran RT via QRIS" />
                        <Article title="Cara Pengurus Membuat Tagihan Bulanan" />
                        <Article title="Mengelola Data Warga di Smart ERTE" />
                        <Article title="Mengatasi Gagal Login Aplikasi" />
                    </div>
                </div>
                <div className="mb-12">
                    <h2 className="text-3xl font-bold mb-8 text-center">Pertanyaan yang Sering Ditanyakan</h2>
                    <div className="w-full space-y-4">
                        <FAQ
                            q="Apakah Smart ERTE berbayar?"
                            a="Smart ERTE menyediakan paket sesuai kebutuhan RT dan perumahan."
                        />
                        <FAQ
                            q="Apakah data warga aman?"
                            a="Kami menerapkan standar keamanan dan enkripsi data."
                        />
                        <FAQ
                            q="Apakah bisa digunakan di semua perumahan?"
                            a="Ya, Smart ERTE fleksibel untuk berbagai lingkungan."
                        />
                    </div>
                </div>
                <div className="bg-gradient-to-br from-[#c0dc39] to-[#1f8a71] rounded-3xl p-5 md:p-10 shadow-lg text-center">
                    <FaQuestionCircle className="text-white text-5xl mx-auto mb-4" />
                    <h3 className="text-3xl md:text-4xl text-white font-bold mb-3">Tidak Menemukan Jawaban?</h3>
                    <p className="text-white mb-6">Tim Smart ERTE siap membantu Anda secara langsung.</p>
                    <a href="/hubungi-kami" className="inline-flex items-center gap-2 bg-primary text-white px-8 py-4 rounded-full font-semibold hover:bg-[#15755c] transition">Hubungi Kami</a>
                </div>
            </div>
        </div>
    </section>
    <Footer />
    </>
  );
}
function Category({ icon, title, desc, link = "#" }) {
  return (
    <Link to={link} className="bg-white rounded-2xl p-6 shadow hover:shadow-lg transition">
      <div className="text-primary text-2xl mb-4">{icon}</div>
      <h3 className="font-semibold text-lg mb-1">{title}</h3>
      <p className="text-sm text-gray-500">{desc}</p>
    </Link>
  );
}

function Article({ title }) {
  return (
    <a
      href="#"
      className="bg-white rounded-2xl p-6 shadow hover:shadow-lg transition flex justify-between items-center"
    >
      <span className="font-medium">{title}</span>
      <FaArrowRight className="text-primary" />
    </a>
  );
}

function FAQ({ q, a }) {
  return (
    <details className="bg-white rounded-2xl shadow p-5">
      <summary className="font-semibold cursor-pointer">
        {q}
      </summary>
      <p className="text-gray-600 mt-3">{a}</p>
    </details>
  );
}
