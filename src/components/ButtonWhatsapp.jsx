import { FaWhatsapp } from "react-icons/fa";

export default function FloatingWhatsapp() {
  const phoneNumber = "6287859730236";
  const message = encodeURIComponent(
    "Halo Smart ERTE, saya butuh bantuan 🙏"
  );

  return (
    <div className="fixed bottom-6 right-6 z-[9999] group">
      
      {/* TOOLTIP */}
      <div
        className="
          absolute right-16 top-1/2 -translate-y-1/2
          bg-white text-gray-600 text-sm
          px-4 py-2 rounded-full
          opacity-0 translate-x-2
          group-hover:opacity-100 group-hover:translate-x-0
          transition-all duration-300
          pointer-events-none
          whitespace-nowrap
          shadow-lg
        "
      >
        Butuh bantuan?
      </div>

      {/* WHATSAPP BUTTON */}
      <a
        href={`https://wa.me/${phoneNumber}?text=${message}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat WhatsApp Smart ERTE"
        className="
          w-14 h-14 rounded-full
          bg-[#1f8a71] hover:bg-[#166f5b]
          flex items-center justify-center
          shadow-lg hover:shadow-xl
          transition-all duration-300
          animate-phone-ring
        "
      >
        <FaWhatsapp className="text-white text-3xl" />
      </a>
    </div>
  );
}
