import { useEffect } from "react";
import { FaWhatsapp, FaEnvelope, FaMapMarkerAlt } from "react-icons/fa";
import Header from "../components/Header";
import Footer from "../components/Footer";

const COLORS = {
    background: "#F5FAF8",
    primary: "#1f8a71",
}
export default function ContactPage() {
    useEffect(() => {
        document.title = "Smart ERTE – Hubungi Kami";
      }, []);
  return (
    <>
    <Header />
    <section className="min-h-screen bg-[--bg] flex items-center py-28" style={{'--bg':COLORS.background}} >
      <div className="max-w-6xl mx-auto px-6 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div>
            <h1 className="text-4xl md:text-5xl mb-6">Mari Terhubung dengan Tim Smart ERTE <br /></h1>
            <p className="text-gray-600 max-w-md mb-10">Punya pertanyaan, ingin demo, atau tertarik bekerja sama? Sampaikan kebutuhan Anda dan kami akan segera membantu.</p>
            <div className="space-y-5">
              <a
                href="https://wa.me/6287859730236"
                className="flex items-center gap-4 p-4 bg-white rounded-2xl shadow hover:shadow-lg transition"
              >
                <FaWhatsapp className="text-primary text-xl" />
                <div>
                  <p className="font-semibold">WhatsApp</p>
                  <p className="text-sm text-gray-500">Respon cepat & demo</p>
                </div>
              </a>

              <a
                href="mailto:admin@erte.co.id"
                className="flex items-center gap-4 p-4 bg-white rounded-2xl shadow hover:shadow-lg transition"
              >
                <FaEnvelope className="text-primary text-xl" />
                <div>
                  <p className="font-semibold">Email Resmi</p>
                  <p className="text-sm text-gray-500">Kerja sama & formal</p>
                </div>
              </a>

              <div className="flex items-center gap-4 p-4 bg-white rounded-2xl shadow">
                <FaMapMarkerAlt className="text-primary text-xl" />
                <div>
                  <p className="font-semibold">Kantor</p>
                  <p className="text-sm text-gray-500">
                    Gading Serpong, Tangerang
                  </p>
                </div>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-3xl shadow-2xl p-10">
            <h3 className="text-2xl font-bold mb-2">Kirim Pesan</h3>
            <p className="text-gray-500 text-sm mb-8">Ceritakan kebutuhan Anda, tim kami akan segera menghubungi.</p>

            <form className="space-y-5">
              <input
                type="text"
                placeholder="Nama Lengkap"
                className="w-full border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary"
              />

              <input
                type="email"
                placeholder="Email"
                className="w-full border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary"
              />

              <textarea
                rows="4"
                placeholder="Ceritakan kebutuhan Anda..."
                className="w-full border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary"
              />

              <button
                type="submit"
                className="w-full bg-primary text-white py-4 rounded-full font-semibold hover:bg-[#15755c] transition"
              >
                Kirim Pesan
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
    <Footer />
    </>
  );
}
