import { useMemo, useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, MessageCircle } from "lucide-react";
import {
  formatRupiah,
  getProductStartingPrice,
  inferBrewCategory,
  WHATSAPP_NUMBER,
  type PublicProduct,
} from "@/lib/storeApi";
import { ElasticWaveDivider } from "@/components/ElasticWaveDivider";
import { ProductCard } from "@/components/ProductCard";
import { RevealText } from "@/components/RevealText";

interface HomePageProps {
  products: PublicProduct[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onQuickAdd: (product: PublicProduct) => void;
}

export function HomePage({
  products,
  loading,
  error,
  onRetry,
  onQuickAdd,
}: HomePageProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroBgY = useTransform(heroScroll, [0, 1], ["0%", "14%"]);

  const { espressoStats, filterStats, otherStats, featuredProducts } = useMemo(() => {
    const espresso = products.filter((p) => inferBrewCategory(p) === "espresso");
    const filter = products.filter((p) => inferBrewCategory(p) === "filter");
    const other = products.filter((p) => inferBrewCategory(p) === "other");

    const minPrice = (arr: PublicProduct[]) =>
      arr.length > 0 ? Math.min(...arr.map(getProductStartingPrice)) : 0;

    // Ready stock first for featured showcase (max 8 items)
    const sorted = [...products].sort((a, b) => {
      const aReady = a.total_stok > 0 ? 0 : 1;
      const bReady = b.total_stok > 0 ? 0 : 1;
      if (aReady !== bReady) return aReady - bReady;
      return a.nama_barang.localeCompare(b.nama_barang, "id");
    });

    return {
      espressoStats: { count: espresso.length, min: minPrice(espresso), img: espresso.find((p) => p.image_url)?.image_url },
      filterStats: { count: filter.length, min: minPrice(filter), img: filter.find((p) => p.image_url)?.image_url },
      otherStats: { count: other.length, min: minPrice(other), img: other.find((p) => p.image_url)?.image_url },
      featuredProducts: sorted.slice(0, 8),
    };
  }, [products]);

  const brewCollections = [
    {
      key: "espresso",
      to: "/katalog?brew=espresso",
      badge: "ESPRESSO",
      badgeStyle: "bg-[#111A14] text-[#D98A2B]",
      title: "Espresso",
      desc: "Untuk shot espresso dan kopi susu",
      count: espressoStats.count,
      unit: "kopi",
      minPrice: espressoStats.min,
      img: espressoStats.img,
    },
    {
      key: "filter",
      to: "/katalog?brew=filter",
      badge: "FILTER",
      badgeStyle: "bg-white text-[#3E5244]",
      title: "Filter",
      desc: "Untuk pour-over, V60, dan seduh manual",
      count: filterStats.count,
      unit: "kopi",
      minPrice: filterStats.min,
      img: filterStats.img,
    },
    {
      key: "other",
      to: "/katalog?brew=other",
      badge: "BAHAN",
      badgeStyle: "bg-[#DCEADF] text-[#00381E]",
      title: "Sirup & Bahan",
      desc: "Pelengkap minuman kafe dan dapur seduh",
      count: otherStats.count,
      unit: "produk",
      minPrice: otherStats.min,
      img: otherStats.img,
    },
  ];

  return (
    <div>
      {/* Compact Editorial Hero — keeps top of next section peeking cleanly */}
      <section
        ref={heroRef}
        className="relative flex min-h-[54svh] sm:min-h-[60svh] flex-col justify-between overflow-hidden bg-[#002614] text-white"
      >
        <motion.div
          aria-hidden="true"
          style={{ y: heroBgY }}
          className="absolute inset-0 will-change-transform"
        >
          <img
            src="/images/hero-roastery.jpg"
            alt="Seduhan kopi specialty dan biji kopi sangrai Tanabrew"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#002614]/92 via-[#00381E]/75 to-[#002614]/45" />
        </motion.div>

        <div className="relative z-10 mx-auto w-full max-w-7xl flex-1 flex flex-col justify-center px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="max-w-2xl space-y-4">
            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.0, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
              className="inline-block rounded-md border border-white/25 bg-[#00381E]/80 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#DCEADF]"
            >
              Tanabrew Roastery Indonesia
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.2, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="font-display text-[clamp(2.2rem,5.5vw,4.3rem)] font-normal tracking-tight leading-[1.16] pb-1 text-white"
            >
              Kopi segar pilihan dari roastery kami
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.1, delay: 0.38, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-xl text-sm sm:text-base text-[#F4F7F3] leading-relaxed"
            >
              Cek stok roastery secara langsung, pilih ukuran kemasan yang sesuai, dan pesan lewat WhatsApp bersama tim kami.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.05, delay: 0.54, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-wrap items-center gap-3 pt-1"
            >
              <Link
                to="/katalog"
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#D98A2B] px-5 py-2.5 text-sm font-bold text-[#111A14] hover:brightness-95 active:scale-95 transition-all"
              >
                Jelajahi Katalog
              </Link>
              <Link
                to="/wholesale"
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-white/40 bg-[#00381E]/60 px-5 py-2.5 text-sm font-medium text-white hover:bg-[#00381E] active:scale-95 transition-all"
              >
                Suplai Kafe (B2B)
              </Link>
            </motion.div>
          </div>
        </div>

        <div className="relative z-10">
          <ElasticWaveDivider fillColor="#F4F7F3" />
        </div>
      </section>

      {/* Brew Category Showcase (Flo-style: Espresso, Filter, Sirup & Bahan) */}
      <section className="bg-[#F4F7F3] text-[#111A14] pt-6 pb-10 sm:pt-8 sm:pb-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
          <RevealText>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#00512C]">
              Pilih Sesuai Cara Seduh
            </p>
            <h2 className="mt-1 font-display text-2xl sm:text-4xl font-normal tracking-tight leading-[1.15] text-[#00381E]">
              Espresso, filter, atau pelengkap kedai
            </h2>
          </RevealText>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-6">
            {brewCollections.map((col, idx) => (
              <RevealText key={col.key} delay={idx * 0.1}>
                <Link to={col.to} className="group block">
                  <div className="relative aspect-[4/3] sm:aspect-square w-full overflow-hidden rounded-xl bg-[#EAE5DC]">
                    {col.img ? (
                      <img
                        src={col.img}
                        alt={col.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center p-6">
                        <span className="font-display text-2xl text-[#00381E]/75">
                          {col.title}
                        </span>
                      </div>
                    )}
                    <span
                      className={`absolute top-3 left-3 rounded px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${col.badgeStyle}`}
                    >
                      {col.badge}
                    </span>
                  </div>
                  <div className="pt-3 space-y-0.5">
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-lg sm:text-xl font-normal text-[#111A14] group-hover:text-[#00512C] transition-colors">
                        {col.title}
                      </h3>
                      <ArrowRight
                        size={16}
                        className="text-[#3E5244] transition-transform duration-300 group-hover:translate-x-1"
                      />
                    </div>
                    <p className="text-xs sm:text-sm text-[#3E5244]">{col.desc}</p>
                    {!loading && col.count > 0 && (
                      <p className="text-xs text-[#3E5244]/85 pt-0.5 tabular-nums">
                        {col.count} {col.unit}
                        {col.minPrice > 0 ? ` · mulai ${formatRupiah(col.minPrice)}` : ""}
                      </p>
                    )}
                  </div>
                </Link>
              </RevealText>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products Preview (max 8 items + "Lihat semua" button) */}
      <section className="bg-[#F4F7F3] text-[#111A14] pt-4 pb-12 sm:pt-6 sm:pb-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4 border-t border-[#00381E]/10 pt-8">
            <RevealText>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#00512C]">
                Katalog Pilihan
              </p>
              <h2 className="mt-1 font-display text-2xl sm:text-4xl font-normal tracking-tight leading-[1.15] text-[#00381E]">
                Stok siap kirim hari ini
              </h2>
            </RevealText>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
              {[1, 2, 3, 4].map((idx) => (
                <div key={idx} className="space-y-2.5 animate-pulse">
                  <div className="aspect-square rounded-xl bg-[#DCEADF]/70" />
                  <div className="h-4 w-3/4 rounded bg-[#DCEADF]" />
                  <div className="h-3.5 w-1/2 rounded bg-[#DCEADF]/70" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-red-800/20 bg-white p-6 text-center space-y-3 max-w-lg mx-auto">
              <p className="text-sm text-[#3E5244]">{error}</p>
              <button
                type="button"
                onClick={onRetry}
                className="rounded-lg bg-[#00381E] px-4 py-2 text-xs font-semibold text-white"
              >
                Muat Ulang
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
                {featuredProducts.map((product, index) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    index={index}
                    onQuickAdd={onQuickAdd}
                  />
                ))}
              </div>

              <div className="pt-2">
                <Link
                  to="/katalog"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#111A14]/40 bg-transparent px-5 py-2.5 text-sm font-medium text-[#111A14] hover:bg-[#111A14] hover:text-white transition-colors"
                >
                  <span>Lihat semua {products.length} produk</span>
                  <ArrowRight size={15} />
                </Link>
              </div>
            </>
          )}
        </div>
      </section>

      {/* Compact Roastery & Wholesale Strip */}
      <section className="bg-[#DCEADF] text-[#111A14]">
        <ElasticWaveDivider fillColor="#F4F7F3" waveEdge="top" />
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
          <div className="rounded-2xl bg-white border border-[#00381E]/15 p-6 sm:p-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <RevealText className="max-w-xl space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#00512C]">
                Eceran &amp; Suplai Kedai (B2B)
              </p>
              <h2 className="font-display text-2xl sm:text-4xl font-normal tracking-tight leading-[1.15] text-[#00381E]">
                Butuh suplai kopi rutin untuk kafe atau hotel?
              </h2>
              <p className="text-sm text-[#3E5244] leading-relaxed">
                Tersedia harga khusus mitra kedai kopi dari Yogyakarta &amp; Lombok. Konsultasikan profil sangrai yang pas langsung via WhatsApp.
              </p>
            </RevealText>

            <div className="flex flex-wrap gap-3 shrink-0">
              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                  "Halo Tanabrew Roastery, saya ingin konsultasi suplai kopi B2B / harga khusus kafe."
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#D98A2B] px-5 py-2.5 text-sm font-bold text-[#111A14] hover:brightness-95 transition-all"
              >
                <MessageCircle size={17} />
                Chat WhatsApp Admin
              </a>
              <Link
                to="/panduan-seduh"
                className="inline-flex min-h-[44px] items-center rounded-lg border border-[#00381E]/25 px-5 py-2.5 text-sm font-medium text-[#00381E] hover:bg-[#F4F7F3] transition-colors"
              >
                Lihat Panduan Seduh
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
