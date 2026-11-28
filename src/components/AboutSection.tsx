import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { SHOPEE_STORE_URL } from "@/lib/storeApi";
import { ElasticWaveDivider } from "@/components/ElasticWaveDivider";
import { RevealText } from "@/components/RevealText";

export function AboutSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const imageY = useTransform(scrollYProgress, [0, 1], [-28, 28]);

  return (
    <section
      id="tentang"
      ref={sectionRef}
      className="relative bg-[#00512C] text-[#F4F7F3] overflow-hidden"
    >
      <div className="bg-[#F4F7F3]">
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
                alt="Proses sangrai biji kopi di Tanabrew Roastery"
                loading="lazy"
                className="aspect-[3/4] w-full object-cover"
              />
            </motion.div>
          </div>

          <div className="lg:col-span-7 space-y-6">
            <RevealText>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#DCEADF]">
                Tentang Tanabrew Roastery
              </p>
            </RevealText>

            <RevealText delay={0.14}>
              <h2 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-normal tracking-tight leading-[1.15] sm:leading-[1.15] lg:leading-[1.12] text-white">
                Disangrai rapi untuk seduhan harian &amp; kedai kopi
              </h2>
            </RevealText>

            <RevealText delay={0.24}>
              <div className="space-y-4 text-sm sm:text-base text-[#F4F7F3] leading-relaxed max-w-2xl">
                <p>
                  Tanabrew Roastery menyangrai biji kopi pilihan dari berbagai daerah di Indonesia, menjaga profil rasa tetap konsisten baik untuk penikmat kopi rumahan maupun mitra kedai kopi.
                </p>
                <p>
                  Melalui website ini, Anda dapat memantau ketersediaan stok terkini secara langsung dan menyusun pesanan ke tim kami lewat WhatsApp.
                </p>
              </div>
            </RevealText>

            <RevealText delay={0.34}>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <motion.a
                  whileTap={{ scale: 0.96 }}
                  href="#katalog"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#D98A2B] px-6 py-3 text-sm font-bold text-[#111A14] hover:brightness-95 transition-all"
                >
                  Pesan Kopi Sekarang
                </motion.a>
                <motion.a
                  whileTap={{ scale: 0.96 }}
                  href={SHOPEE_STORE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-white/35 px-5 py-3 text-sm font-medium text-white hover:bg-white/10 transition-colors"
                >
                  Kunjungi Toko Shopee
                </motion.a>
              </div>
            </RevealText>
          </div>
        </div>
      </div>

      <ElasticWaveDivider fillColor="#DCEADF" />
    </section>
  );
}
