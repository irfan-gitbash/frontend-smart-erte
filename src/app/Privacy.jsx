import { useEffect } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function PrivacyPolicy() {
  useEffect(() => {
    document.title = "Kebijakan Privasi | Smart ERTE";
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-white text-gray-700">
      <Header />

      <main className="max-w-4xl mx-auto px-6 pt-32 pb-20">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
          Kebijakan Privasi
        </h1>

        <p className="text-sm text-gray-500 mb-10">
          Terakhir diperbarui: {new Date().toLocaleDateString("id-ID")}
        </p>

        <section className="space-y-8 text-base leading-relaxed">
          <p>
            Selamat datang di <strong>Smart ERTE</strong>. Privasi Anda sangat
            penting bagi kami. Dokumen Kebijakan Privasi ini menjelaskan bagaimana
            kami mengumpulkan, menggunakan, menyimpan, dan melindungi informasi
            pribadi pengguna aplikasi dan layanan Smart ERTE.
          </p>

          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              1. Informasi yang Kami Kumpulkan
            </h2>
            <ul className="list-disc pl-6 space-y-1">
              <li>Data identitas seperti nama, alamat, nomor telepon, dan email</li>
              <li>Data kependudukan yang diinput oleh RT atau pengguna</li>
              <li>Informasi transaksi pembayaran iuran dan layanan</li>
              <li>Data teknis seperti alamat IP, jenis perangkat, dan log aktivitas</li>
            </ul>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              2. Penggunaan Informasi
            </h2>
            <p>
              Informasi yang dikumpulkan digunakan untuk:
            </p>
            <ul className="list-disc pl-6 space-y-1">
              <li>Menyediakan dan mengelola layanan Smart ERTE</li>
              <li>Memproses pembayaran dan pencatatan administrasi</li>
              <li>Meningkatkan kualitas layanan dan fitur aplikasi</li>
              <li>Komunikasi terkait layanan, notifikasi, dan dukungan pengguna</li>
            </ul>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              3. Penyimpanan dan Keamanan Data
            </h2>
            <p>
              Kami menerapkan langkah-langkah keamanan teknis dan organisasi yang
              wajar untuk melindungi data pribadi dari akses tidak sah,
              penyalahgunaan, atau kebocoran data.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              4. Pembagian Informasi
            </h2>
            <p>
              Smart ERTE tidak menjual atau menyewakan data pribadi pengguna kepada
              pihak ketiga. Data hanya dapat dibagikan jika diwajibkan oleh hukum
              atau untuk kepentingan operasional layanan dengan mitra terpercaya.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              5. Hak Pengguna
            </h2>
            <p>
              Pengguna berhak untuk mengakses, memperbarui, atau meminta
              penghapusan data pribadi sesuai dengan ketentuan peraturan
              perundang-undangan yang berlaku.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              6. Perubahan Kebijakan Privasi
            </h2>
            <p>
              Kebijakan Privasi ini dapat diperbarui dari waktu ke waktu.
              Perubahan akan diumumkan melalui aplikasi atau situs resmi Smart ERTE.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              7. Hubungi Kami
            </h2>
            <p>
              Jika Anda memiliki pertanyaan terkait Kebijakan Privasi ini, silakan
              hubungi kami melalui email:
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
