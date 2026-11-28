import { useState } from "react";
import { motion } from "framer-motion";
import { ChevronDown, MessageCircle } from "lucide-react";
import { WHATSAPP_NUMBER } from "@/lib/storeApi";
import { ElasticWaveDivider } from "@/components/ElasticWaveDivider";

const LOMBOK_WA = "6281916589444";

interface HubLocation {
  id: string;
  city: string;
  role: string;
  addressPlaceholder: string;
  hoursPlaceholder: string;
  notes: string;
  waNumber: string;
}

const LOCATIONS: HubLocation[] = [
  {
    id: "yogyakarta",
    city: "Yogyakarta",
    role: "Operasional & Pengiriman Jawa",
    addressPlaceholder: "[Lengkapi alamat detail lokasi Yogyakarta]",
    hoursPlaceholder: "[Lengkapi jam operasional]",
    notes: "Melayani pemesanan eceran, kebutuhan kedai kopi, dan pengiriman antar kota.",
    waNumber: WHATSAPP_NUMBER,
  },
  {
    id: "lombok",
    city: "Lombok",
    role: "Operasional & Pengiriman Nusa Tenggara",
    addressPlaceholder: "[Lengkapi alamat detail lokasi Lombok]",
    hoursPlaceholder: "[Lengkapi jam operasional]",
    notes: "Melayani pengambilan lokal serta suplai kopi untuk kafe dan hotel di wilayah Lombok.",
    waNumber: LOMBOK_WA,
  },
];

export function LocationsSection() {
  const [openId, setOpenId] = useState<string>("yogyakarta");

  return (
    <section id="lokasi" className="bg-[#DCEADF] text-[#111A14] pt-10">
      <div className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 sm:pb-24 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 space-y-4"
          >
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#00512C]">
              Jangkauan &amp; Titik Distribusi
            </p>
            <h2 className="font-display text-4xl sm:text-6xl font-bold uppercase tracking-tight leading-[0.95] text-[#00381E]">
              Hadir di Yogyakarta &amp; Lombok
            </h2>
            <p className="text-sm sm:text-base text-[#3E5244] leading-relaxed">
              Tim kami mengatur ketersediaan stok agar pengiriman tetap cepat untuk wilayah Jawa maupun Nusa Tenggara. Klik lokasi di samping untuk melihat detail kontak dan jadwal operasional.
            </p>
          </motion.div>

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
                      <span className="block font-display text-2xl font-bold uppercase tracking-tight text-[#00381E]">
                        {loc.city}
                      </span>
                      <span className="block text-xs font-semibold text-[#3E5244]">
                        {loc.role}
                      </span>
                    </div>
                    <ChevronDown
                      size={20}
                      className={`shrink-0 text-[#00381E] transition-transform duration-300 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="border-t border-[#00381E]/10 px-5 py-4 space-y-3 bg-[#F4F7F3]/60 text-sm text-[#111A14]">
                      <p className="text-[#3E5244]">{loc.notes}</p>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 text-xs">
                        <div className="rounded-xl border border-[#00381E]/15 bg-white p-3">
                          <span className="block font-bold uppercase text-[#00512C] mb-1">
                            Alamat
                          </span>
                          <span>{loc.addressPlaceholder}</span>
                        </div>
                        <div className="rounded-xl border border-[#00381E]/15 bg-white p-3">
                          <span className="block font-bold uppercase text-[#00512C] mb-1">
                            Jam Operasional
                          </span>
                          <span>{loc.hoursPlaceholder}</span>
                        </div>
                      </div>
                      <a
                        href={`https://wa.me/${loc.waNumber}?text=${encodeURIComponent(
                          `Halo Tanabrew, saya ingin tanya stok dan pengiriman area ${loc.city}.`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#00381E] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#00512C] transition-colors"
                      >
                        <MessageCircle size={15} />
                        Tanya Admin Area {loc.city}
                      </a>
                    </div>
                  )}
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
