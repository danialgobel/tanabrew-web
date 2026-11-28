import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, MessageCircle } from "lucide-react";
import { WHATSAPP_NUMBER } from "@/lib/storeApi";
import { ElasticWaveDivider } from "@/components/ElasticWaveDivider";
import { RevealText } from "@/components/RevealText";

const LOMBOK_WA = "6281916589444";

interface HubLocation {
  id: string;
  city: string;
  role: string;
  areaInfo: string;
  hoursInfo: string;
  notes: string;
  waNumber: string;
}

const LOCATIONS: HubLocation[] = [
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
    waNumber: LOMBOK_WA,
  },
];

export function LocationsSection() {
  const [openId, setOpenId] = useState<string>("yogyakarta");

  return (
    <section id="lokasi" className="bg-[#DCEADF] text-[#111A14] pt-12">
      <div className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 sm:pb-28 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5 space-y-4">
            <RevealText>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#00512C]">
                Jangkauan &amp; Titik Distribusi
              </p>
            </RevealText>
            <RevealText delay={0.14}>
              <h2 className="font-display text-4xl sm:text-5xl lg:text-[3.4rem] font-normal tracking-tight leading-[1.15] sm:leading-[1.15] lg:leading-[1.12] text-[#00381E]">
                Hadir di Yogyakarta &amp; Lombok
              </h2>
            </RevealText>
            <RevealText delay={0.24}>
              <p className="text-sm sm:text-base text-[#3E5244] leading-relaxed">
                Tim kami menjaga ketersediaan stok agar pengiriman tetap cepat untuk wilayah Jawa maupun Nusa Tenggara. Klik lokasi untuk melihat detail layanan dan kontak admin.
              </p>
            </RevealText>
          </div>

          <div className="lg:col-span-7 space-y-3">
            {LOCATIONS.map((loc) => {
              const isOpen = openId === loc.id;
              return (
                <div
                  key={loc.id}
                  className="rounded-[20px] border border-[#00381E]/20 bg-white overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenId(isOpen ? "" : loc.id)}
                    className="flex min-h-[64px] w-full items-center justify-between gap-4 px-5 py-4 text-left hover:bg-[#F4F7F3] transition-colors"
                  >
                    <div>
                      <span className="block font-display text-2xl font-normal tracking-tight text-[#00381E]">
                        {loc.city}
                      </span>
                      <span className="block text-xs font-medium text-[#3E5244]">
                        {loc.role}
                      </span>
                    </div>
                    <motion.span
                      animate={{ rotate: isOpen ? 180 : 0 }}
                      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                      className="shrink-0 text-[#00381E]"
                    >
                      <ChevronDown size={20} />
                    </motion.span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        key="content"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <motion.div
                          initial={{ y: -8 }}
                          animate={{ y: 0 }}
                          exit={{ y: -8 }}
                          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                          className="border-t border-[#00381E]/10 px-5 py-4 space-y-3 bg-[#F4F7F3]/60 text-sm text-[#111A14]"
                        >
                          <p className="text-[#3E5244]">{loc.notes}</p>
                          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 text-xs">
                            <div className="rounded-xl border border-[#00381E]/15 bg-white p-3">
                              <span className="block font-bold uppercase text-[#00512C] mb-1">
                                Area Layanan
                              </span>
                              <span>{loc.areaInfo}</span>
                            </div>
                            <div className="rounded-xl border border-[#00381E]/15 bg-white p-3">
                              <span className="block font-bold uppercase text-[#00512C] mb-1">
                                Jam Layanan Admin
                              </span>
                              <span>{loc.hoursInfo}</span>
                            </div>
                          </div>
                          <motion.a
                            whileTap={{ scale: 0.96 }}
                            href={`https://wa.me/${loc.waNumber}?text=${encodeURIComponent(
                              `Halo Tanabrew, saya ingin tanya stok dan pengiriman area ${loc.city}.`
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#00381E] px-4 py-2.5 text-xs font-medium text-white hover:bg-[#00512C] transition-colors"
                          >
                            <MessageCircle size={15} />
                            Tanya Admin Area {loc.city}
                          </motion.a>
                        </motion.div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <ElasticWaveDivider fillColor="#F4F7F3" />
    </section>
  );
}
