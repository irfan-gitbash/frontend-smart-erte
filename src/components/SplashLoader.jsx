import { motion } from "framer-motion";

export default function SplashLoader() {
  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#1f8a71]">
      <div className="absolute w-[320px] h-[320px] rounded-full bg-white/10 blur-3xl animate-pulse" />

      <motion.div
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="relative z-10 flex flex-col items-center"
      >
        <img
          src="/logo-footer.svg"
          alt="Smart ERTE"
          className="w-28 h-auto mb-6"
        />
        <motion.div
          className="w-6 h-6 rounded-full border-[3px] border-white/30 border-t-white"
          animate={{ rotate: 360 }}
          transition={{
            repeat: Infinity,
            duration: 1,
            ease: "linear",
          }}
        />
      </motion.div>
    </div>
  );
}
