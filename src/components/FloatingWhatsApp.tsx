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
      aria-label={t("Tanya Kami via WhatsApp", "Ask Us on WhatsApp")}
      className={`fixed right-3.5 z-30 inline-flex items-center gap-1.5 rounded-full bg-[#00381E] pl-1 pr-3 py-1 shadow-md border border-white/15 hover:bg-[#00512C] active:scale-95 transition-all duration-300 ${
        hasMobileCartBar ? "bottom-[4.5rem] sm:bottom-5" : "bottom-3.5 sm:bottom-5"
      }`}
    >
      <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#25D366]">
        <svg viewBox="0 0 32 32" className="block h-3.5 w-3.5 fill-white" aria-hidden="true">
          <path d="M16 3C8.82 3 3 8.82 3 16c0 2.3.6 4.55 1.74 6.53L3.1 28.9l6.54-1.71A12.94 12.94 0 0 0 16 29c7.18 0 13-5.82 13-13S23.18 3 16 3zm7.58 18.37c-.32.9-1.85 1.72-2.55 1.82-.68.1-1.54.14-2.49-.16-.58-.18-1.32-.43-2.27-.84-3.99-1.72-6.6-5.73-6.8-6-.2-.26-1.63-2.16-1.63-4.13 0-1.97 1.03-2.94 1.4-3.34.37-.4.8-.5 1.07-.5h.77c.25 0 .58-.09.9.69.33.8 1.13 2.77 1.23 2.97.1.2.17.44.03.7-.13.27-.2.43-.4.66-.2.24-.42.53-.6.71-.2.2-.4.42-.17.82.23.4 1.03 1.7 2.21 2.75 1.52 1.35 2.8 1.77 3.2 1.97.4.2.63.17.86-.1.24-.27 1.01-1.18 1.28-1.58.27-.4.54-.33.9-.2.37.13 2.34 1.1 2.74 1.3.4.2.67.3.77.47.1.17.1.97-.22 1.87z" />
        </svg>
      </span>
      <span className="text-[11px] font-semibold leading-none text-white whitespace-nowrap">
        {t("Tanya Kami", "Ask Us")}
      </span>
    </a>
  );
}
