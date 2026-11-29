import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, MessageCircle } from "lucide-react";
import { LOMBOK_WHATSAPP_NUMBER, SHOPEE_STORE_URL, WHATSAPP_NUMBER } from "@/lib/storeApi";
import { RevealText } from "@/components/RevealText";
import { useLanguage } from "@/lib/i18n";

const LOCATIONS = [
  {
    id: "yogyakarta",
    city: "Yogyakarta",
    role: "Pusat Roastery & Pengiriman Jawa",
    areaInfo: "Kota Yogyakarta & Pengiriman Seluruh Jawa",
    hoursInfo: "Senin - Sabtu, 09.00 - 17.00 WIB",
    notes: "Melayani pemesanan eceran, suplai rutin kedai kopi, dan pengiriman antar kota.",
    waNumber: WHATSAPP_NUMBER,
  },
  {
    id: "lombok",
    city: "Lombok",
    role: "Hub Distribusi Nusa Tenggara",
    areaInfo: "Mataram & Wilayah Lombok Sekitarnya",
    hoursInfo: "Senin - Sabtu, 09.00 - 17.00 WITA",
    notes: "Melayani pengambilan langsung area lokal serta suplai kopi untuk kafe dan hotel di Lombok.",
    waNumber: LOMBOK_WHATSAPP_NUMBER,
  },
];

export function AboutLocationsPage() {
  const [openId, setOpenId] = useState<string>("yogyakarta");
  const { t } = useLanguage();

  return (
    <div className="bg-[#F4F7F3] text-[#111A14]">
      <section className="py-8 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-[#00381E]/15 bg-[#00381E]">
              <img
                src="/images/about-roastery.jpg"
                alt="Proses sangrai biji kopi di Tanabrew Roastery"
                loading="lazy"
                className="aspect-[4/3] sm:aspect-[3/4] w-full object-cover"
              />
            </div>
          </div>

          <RevealText className="lg:col-span-7 space-y-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#00512C]">
              {t("Tentang Tanabrew Roastery", "About Tanabrew Roastery")}
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-normal tracking-tight leading-[1.15] text-[#00381E]">
              {t("Disangrai rapi untuk seduhan harian & kedai kopi", "Carefully roasted for daily brews & coffee bars")}
            </h1>
            <p className="text-sm sm:text-base text-[#3E5244] leading-relaxed">
              Tanabrew Roastery menyangrai biji kopi pilihan dari berbagai daerah di Indonesia, menjaga profil rasa tetap konsisten baik untuk penikmat kopi rumahan maupun mitra kedai kopi.
            </p>
            <p className="text-sm sm:text-base text-[#3E5244] leading-relaxed">
              Melalui website ini, Anda dapat memantau ketersediaan stok terkini secara langsung dan menyusun pesanan ke tim kami lewat WhatsApp.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/katalog"
                className="inline-flex min-h-[44px] items-center rounded-lg bg-[#D98A2B] px-5 py-2.5 text-sm font-bold text-[#111A14]"
              >
                Lihat Katalog
              </Link>
              <a
                href={SHOPEE_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center rounded-lg border border-[#00381E]/25 px-5 py-2.5 text-sm font-medium text-[#00381E] hover:bg-white"
              >
                Toko Shopee Resmi
              </a>
            </div>
          </RevealText>
        </div>
      </section>

      <section className="bg-[#DCEADF] py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          <RevealText className="lg:col-span-5 space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#00512C]">
              Titik Distribusi
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-normal tracking-tight leading-[1.15] text-[#00381E]">
              Hadir di Yogyakarta &amp; Lombok
            </h2>
            <p className="text-sm text-[#3E5244] leading-relaxed">
              Klik salah satu lokasi untuk melihat layanan pengiriman dan nomor admin area.
            </p>
          </RevealText>

          <div className="lg:col-span-7 space-y-3">
            {LOCATIONS.map((loc) => {
              const isOpen = openId === loc.id;
              return (
                <div
                  key={loc.id}
                  className="rounded-2xl border border-[#00381E]/20 bg-white overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenId(isOpen ? "" : loc.id)}
                    className="flex min-h-[60px] w-full items-center justify-between gap-4 px-5 py-3.5 text-left hover:bg-[#F4F7F3] transition-colors"
                  >
                    <div>
                      <span className="block font-display text-xl sm:text-2xl font-normal text-[#00381E]">
                        {loc.city}
                      </span>
                      <span className="block text-xs text-[#3E5244]">{loc.role}</span>
                    </div>
                    <motion.span
                      animate={{ rotate: isOpen ? 180 : 0 }}
                      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <ChevronDown size={19} className="text-[#00381E]" />
                    </motion.span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="border-t border-[#00381E]/10 px-5 py-4 space-y-3 bg-[#F4F7F3]/60 text-xs sm:text-sm">
                          <p className="text-[#3E5244]">{loc.notes}</p>
                          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 text-xs">
                            <div className="rounded-xl border border-[#00381E]/15 bg-white p-3">
                              <span className="block font-bold uppercase text-[#00512C] mb-0.5">Area Layanan</span>
                              <span>{loc.areaInfo}</span>
                            </div>
                            <div className="rounded-xl border border-[#00381E]/15 bg-white p-3">
                              <span className="block font-bold uppercase text-[#00512C] mb-0.5">Jam Layanan</span>
                              <span>{loc.hoursInfo}</span>
                            </div>
                          </div>
                          <a
                            href={`https://wa.me/${loc.waNumber}?text=${encodeURIComponent(
                              `Halo Tanabrew, saya ingin tanya stok dan pengiriman area ${loc.city}.`
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#00381E] px-4 py-2 text-xs font-medium text-white hover:bg-[#00512C]"
                          >
                            <MessageCircle size={15} />
                            Tanya Admin Area {loc.city}
                          </a>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
