import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";

const STORAGE_KEY = "tanabrew_cookie_ack";

export function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (!localStorage.getItem(STORAGE_KEY)) {
        setVisible(true);
      }
    } catch {
      setVisible(false);
    }
  }, []);

  const dismiss = () => {
    try {
      localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // Ignore storage errors
    }
    setVisible(false);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="fixed bottom-3 inset-x-3 sm:left-auto sm:right-5 sm:max-w-md z-50 rounded-2xl border border-[#00381E]/15 bg-white p-4 shadow-xl text-xs text-[#111A14]"
        >
          <p className="leading-relaxed text-[#3E5244]">
            Kami menggunakan penyimpanan browser untuk menyimpan daftar pesanan Anda agar tetap nyaman saat memilih kopi.{" "}
            <Link to="/privasi" onClick={dismiss} className="font-semibold text-[#00381E] underline">
              Baca kebijakan privasi
            </Link>
            .
          </p>
          <div className="mt-3 flex justify-end">
            <button
              type="button"
              onClick={dismiss}
              className="rounded-lg bg-[#00381E] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#00512C] active:scale-95 transition-all"
            >
              Mengerti
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
