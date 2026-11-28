import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { SHOPEE_STORE_URL } from "@/lib/storeApi";
import { ElasticWaveDivider } from "@/components/ElasticWaveDivider";

export function AboutSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const imageY = useTransform(scrollYProgress, [0, 1], [-24, 24]);

  return (
    <section
      id="tentang"
      ref={sectionRef}
      className="relative bg-[#00512C] text-[#F4F7F3] overflow-hidden"
    >
      <div className="-mt-1 bg-[#F4F7F3]">
        <ElasticWaveDivider fillColor="#00512C" />
      </div>

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <motion.div
              style={{ y: imageY }}
              className="overflow-hidden rounded-[20px] border border-white/20 bg-[#00381E]"
            >
              <img
                src="/images/about-roastery.jpg"
                alt="Proses sangrai kopi di roastery Tanabrew (visual sementara)"
                loading="lazy"
                className="aspect-[3/4] w-full object-cover"
              />
              <p className="px-4 py-2 text-[11px] font-medium text-[#DCEADF] bg-[#00381E]">
                Visual roastery sementara. Siap diganti dengan foto asli Tanabrew.
              </p>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 space-y-6"
          >
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#DCEADF]">
              Tentang Tanabrew Roastery
            </p>
            <h2 className="font-display text-4xl sm:text-6xl font-bold uppercase tracking-tight leading-[0.95] text-white">
              Disangrai Rapi untuk Seduhan Harian &amp; Kedai Kopi
            </h2>
            <div className="space-y-4 text-sm sm:text-base text-[#F4F7F3] leading-relaxed max-w-2xl">
              <p>
                Tanabrew Roastery menyangrai biji kopi pilihan dari berbagai daerah di Indonesia, menjaga profil rasa tetap konsisten baik untuk penikmat kopi rumahan maupun mitra kedai kopi.
              </p>
              <p>
                Melalui website ini, Anda dapat memantau ketersediaan stok terkini dan langsung menyusun pesanan ke tim kami lewat WhatsApp. [Konten profil lengkap Tanabrew dapat disesuaikan sesuai arahan owner.]
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href="#katalog"
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#D98A2B] px-6 py-3 text-sm font-bold text-[#111A14] hover:brightness-95 transition-all"
              >
                Pesan Kopi Sekarang
              </a>
              <a
                href={SHOPEE_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-white/35 px-5 py-3 text-sm font-bold text-white hover:bg-white/10 transition-colors"
              >
                Kunjungi Toko Shopee
              </a>
            </div>
          </motion.div>
        </div>
      </div>

      <ElasticWaveDivider fillColor="#DCEADF" />
    </section>
  );
}
