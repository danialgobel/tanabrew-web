import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useLanguage } from "@/lib/i18n";

const STORAGE_KEY = "tanabrew_cookie_ack";

export function CookieBanner() {
  const [visible, setVisible] = useState(false);
  const { t } = useLanguage();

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
          className="fixed bottom-3 left-3 right-3 sm:right-auto sm:left-5 sm:max-w-md z-50 rounded-2xl border border-[#00381E]/15 bg-white p-4 shadow-xl text-xs text-[#111A14]"
        >
          <p className="leading-relaxed text-[#3E5244]">
            {t(
              "Kami menggunakan penyimpanan browser untuk menyimpan daftar pesanan Anda agar tetap nyaman saat memilih kopi.",
              "We use browser storage to keep your shopping bag and language preferences intact while browsing."
            )}{" "}
            <Link to="/privasi" onClick={dismiss} className="font-semibold text-[#00381E] underline">
              {t("Baca kebijakan privasi", "Read our privacy policy")}
            </Link>
            .
          </p>
          <div className="mt-3 flex justify-end">
            <button
              type="button"
              onClick={dismiss}
              className="rounded-lg bg-[#00381E] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#00512C] active:scale-95 transition-all"
            >
              {t("Mengerti", "Got it")}
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
