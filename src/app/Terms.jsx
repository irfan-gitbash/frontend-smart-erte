import { useEffect } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function SyaratKetentuan() {
  useEffect(() => {
    document.title = "Syarat & Ketentuan | Smart ERTE";
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-white text-gray-700">
      <Header />

      <main className="max-w-4xl mx-auto px-6 pt-32 pb-20">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
          Syarat & Ketentuan
        </h1>

        <p className="text-sm text-gray-500 mb-10">
          Terakhir diperbarui: {new Date().toLocaleDateString("id-ID")}
        </p>

        <section className="space-y-8 text-base leading-relaxed">
          <p>
            Selamat datang di <strong>Smart ERTE</strong>. Dengan mengakses dan
            menggunakan aplikasi serta layanan Smart ERTE, Anda dianggap telah
            membaca, memahami, dan menyetujui seluruh Syarat & Ketentuan yang
            tercantum di bawah ini.
          </p>

          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              1. Definisi
            </h2>
            <p>
              <strong>Smart ERTE</strong> adalah platform digital untuk membantu
              pengelolaan administrasi lingkungan RT/RW, termasuk namun tidak
              terbatas pada data warga, pembayaran iuran, pengumuman, dan layanan
              pendukung lainnya.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              2. Ketentuan Penggunaan
            </h2>
            <ul className="list-disc pl-6 space-y-1">
              <li>
                Pengguna wajib memberikan data yang benar, akurat, dan terbaru
              </li>
              <li>
                Pengguna bertanggung jawab atas keamanan akun dan kredensial
                login
              </li>
              <li>
                Penggunaan layanan harus sesuai dengan hukum dan peraturan yang
                berlaku di Indonesia
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              3. Hak dan Kewajiban Pengguna
            </h2>
            <ul className="list-disc pl-6 space-y-1">
              <li>
                Pengguna berhak menggunakan fitur sesuai dengan paket dan
                ketentuan layanan
              </li>
              <li>
                Pengguna dilarang menyalahgunakan sistem untuk tujuan yang
                melanggar hukum
              </li>
              <li>
                Pengguna bertanggung jawab atas seluruh aktivitas yang dilakukan
                melalui akunnya
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              4. Pembayaran dan Layanan
            </h2>
            <p>
              Beberapa fitur Smart ERTE dapat memerlukan pembayaran. Seluruh
              pembayaran yang dilakukan bersifat sah, tercatat, dan mengikuti
              kebijakan pembayaran yang berlaku. Smart ERTE berhak mengubah
              harga atau paket layanan dengan pemberitahuan sebelumnya.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              5. Pembatasan Tanggung Jawab
            </h2>
            <p>
              Smart ERTE tidak bertanggung jawab atas kerugian langsung maupun
              tidak langsung yang timbul akibat penggunaan atau ketidakmampuan
              menggunakan layanan, sepanjang diperbolehkan oleh hukum yang
              berlaku.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              6. Perubahan Layanan dan Ketentuan
            </h2>
            <p>
              Smart ERTE berhak untuk mengubah, menambah, atau mengurangi fitur
              layanan maupun Syarat & Ketentuan ini sewaktu-waktu. Perubahan akan
              diinformasikan melalui aplikasi atau situs resmi.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              7. Hukum yang Berlaku
            </h2>
            <p>
              Syarat & Ketentuan ini diatur dan ditafsirkan berdasarkan hukum
              yang berlaku di Republik Indonesia.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              8. Hubungi Kami
            </h2>
            <p>
              Jika Anda memiliki pertanyaan mengenai Syarat & Ketentuan ini,
              silakan hubungi kami melalui email:
              <br />
              <a
                href="mailto:admin@erte.co.id"
                className="text-primary font-medium hover:underline"
              >
                admin@erte.co.id
              </a>
            </p>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
