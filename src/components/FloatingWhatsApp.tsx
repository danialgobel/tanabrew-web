import { MessageCircle } from "lucide-react";
import { WHATSAPP_NUMBER } from "@/lib/storeApi";
import { useLanguage } from "@/lib/i18n";

interface FloatingWhatsAppProps {
  hasMobileCartBar: boolean;
}

export function FloatingWhatsApp({ hasMobileCartBar }: FloatingWhatsAppProps) {
  const { t } = useLanguage();

  const message = t(
    "Halo Tanabrew Roastery, saya ingin bertanya tentang pilihan biji kopi atau stok produk.",
    "Hello Tanabrew Roastery, I would like to ask about coffee beans or product availability."
  );

  return (
    <a
      href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t("Tanya Admin via WhatsApp", "Ask Us on WhatsApp")}
      className={`fixed right-4 z-30 inline-flex items-center gap-2 rounded-full bg-[#00381E] px-4 py-2.5 text-xs font-semibold text-white shadow-lg border border-white/15 hover:bg-[#00512C] active:scale-95 transition-all duration-300 ${
        hasMobileCartBar ? "bottom-[4.75rem] sm:bottom-6" : "bottom-4 sm:bottom-6"
      }`}
    >
      <MessageCircle size={16} className="shrink-0" />
      <span>{t("Tanya Admin", "Ask Us")}</span>
    </a>
  );
}
