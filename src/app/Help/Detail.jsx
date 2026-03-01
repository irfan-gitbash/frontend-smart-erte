import { useParams, Link } from "react-router-dom";
import {
  FaArrowLeft,
  FaClock,
  FaUserCircle,
  FaCheckCircle,
} from "react-icons/fa";

import Header from "@/components/Header";
import Footer from "@/components/Footer";

const COLORS = {
  primary: "#1f8a71",
  background: "#F5FAF8",
};

/* SIMULASI DATA ARTIKEL */
const ARTICLES = {
  "bayar-iuran-qris": {
    title: "Cara Membayar Iuran RT via QRIS",
    category: "Pembayaran",
    author: "Tim Smart ERTE",
    readTime: "3 menit",
    content: [
      "Smart ERTE memudahkan warga membayar iuran RT secara digital melalui QRIS.",
      "Dengan QRIS, warga tidak perlu lagi transfer manual atau menyerahkan uang tunai.",
    ],
    steps: [
      "Buka aplikasi Smart ERTE",
      "Masuk ke menu Pembayaran",
      "Pilih tagihan iuran",
      "Scan QRIS dan selesaikan pembayaran",
    ],
  },
};

export default function HelpDetail() {
  const { slug } = useParams();
  const article = ARTICLES[slug];

  if (!article) {
    return (
      <>
        <Header />
        <div className="min-h-screen flex items-center justify-center">
          <p className="text-gray-500">Artikel tidak ditemukan</p>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />

      <section
        className="min-h-screen bg-[--bg] py-20"
        style={{ "--bg": COLORS.background }}
      >
        <div className="max-w-3xl mx-auto px-6">
          {/* BACK */}
          <Link
            to="/help"
            className="inline-flex items-center gap-2 text-primary font-medium mb-6"
          >
            <FaArrowLeft /> Kembali ke Pusat Bantuan
          </Link>

          {/* HEADER */}
          <div className="mb-10">
            <span className="inline-block mb-3 px-4 py-1 text-sm font-semibold rounded-full bg-primary/10 text-primary">
              {article.category}
            </span>

            <h1 className="text-4xl font-bold mb-4">
              {article.title}
            </h1>

            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
              <span className="flex items-center gap-2">
                <FaUserCircle /> {article.author}
              </span>
              <span className="flex items-center gap-2">
                <FaClock /> {article.readTime}
              </span>
            </div>
          </div>

          {/* CONTENT */}
          <article className="bg-white rounded-3xl shadow p-8 space-y-6">
            {article.content.map((text, i) => (
              <p key={i} className="text-gray-700 leading-relaxed">
                {text}
              </p>
            ))}

            <div>
              <h2 className="text-xl font-semibold mb-4">
                Langkah-langkah
              </h2>

              <ul className="space-y-3">
                {article.steps.map((step, i) => (
                  <li
                    key={i}
                    className="flex gap-3 items-start text-gray-700"
                  >
                    <FaCheckCircle className="text-primary mt-1" />
                    {step}
                  </li>
                ))}
              </ul>
            </div>
          </article>

          {/* CTA */}
          <div className="mt-14 bg-gradient-to-br from-[#c0dc39] to-[#1f8a71] rounded-3xl p-10 text-center text-white">
            <h3 className="text-2xl font-bold mb-3">
              Masih Butuh Bantuan?
            </h3>
            <p className="mb-6 opacity-90">
              Tim Smart ERTE siap membantu Anda kapan saja.
            </p>
            <Link
              to="/hubungi-kami"
              className="inline-block bg-white text-primary px-8 py-4 rounded-full font-semibold hover:scale-105 transition"
            >
              Hubungi Kami
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
}
