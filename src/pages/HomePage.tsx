import { useMemo } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, MessageCircle } from "lucide-react";
import {
  formatRupiah,
  getOptimizedImageUrl,
  getProductStartingPrice,
  inferBrewCategory,
  WHATSAPP_NUMBER,
  type PublicProduct,
} from "@/lib/storeApi";
import { useLanguage } from "@/lib/i18n";
import { ElasticWaveDivider } from "@/components/ElasticWaveDivider";
import { ProductCard } from "@/components/ProductCard";
import { ProgressiveImage } from "@/components/ProgressiveImage";
import { RevealText } from "@/components/RevealText";
import {
  ScrollSlideMiniCards,
  pickShowcaseProduct,
} from "@/components/ScrollSlideMiniCards";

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
  const { t } = useLanguage();

  const { espressoStats, filterStats, otherStats, featuredProducts } = useMemo(() => {
    const espresso = products.filter((p) => inferBrewCategory(p) === "espresso");
    const filter = products.filter((p) => inferBrewCategory(p) === "filter");
    const other = products.filter((p) => inferBrewCategory(p) === "other");

    const minPrice = (arr: PublicProduct[]) =>
      arr.length > 0 ? Math.min(...arr.map(getProductStartingPrice)) : 0;

    const sorted = [...products].sort((a, b) => {
      const aReady = a.total_stok > 0 ? 0 : 1;
      const bReady = b.total_stok > 0 ? 0 : 1;
      if (aReady !== bReady) return aReady - bReady;
      return a.nama_barang.localeCompare(b.nama_barang, "id");
    });

    return {
      espressoStats: {
        count: espresso.length,
        min: minPrice(espresso),
        img: espresso.find((p) => p.image_url)?.image_url,
      },
      filterStats: {
        count: filter.length,
        min: minPrice(filter),
        img: filter.find((p) => p.image_url)?.image_url,
      },
      otherStats: {
        count: other.length,
        min: minPrice(other),
        img: other.find((p) => p.image_url)?.image_url,
      },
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
      desc: t("Untuk shot dan kopi susu", "For shots & milk drinks"),
      count: espressoStats.count,
      unit: t("kopi", "coffees"),
      minPrice: espressoStats.min,
      img: espressoStats.img,
    },
    {
      key: "filter",
      to: "/katalog?brew=filter",
      badge: "FILTER",
      badgeStyle: "bg-white text-[#3E5244]",
      title: "Filter",
      desc: t("Untuk pour-over, V60, dan drip", "For pour-over, V60, & drip"),
      count: filterStats.count,
      unit: t("kopi", "coffees"),
      minPrice: filterStats.min,
      img: filterStats.img,
    },
    {
      key: "other",
      to: "/katalog?brew=other",
      badge: t("BAHAN", "PANTRY"),
      badgeStyle: "bg-[#DCEADF] text-[#00381E]",
      title: t("Sirup & Bahan", "Syrups & Pantry"),
      desc: t("Pelengkap minuman kedai", "Cafe syrups & essentials"),
      count: otherStats.count,
      unit: t("produk", "items"),
      minPrice: otherStats.min,
      img: otherStats.img,
    },
  ];

  return (
    <div>
      {/* Editorial Hero: Full-bleed 21:9 on Desktop, Split 16:9 on Mobile */}
      <section className="relative w-full flex flex-col justify-between overflow-hidden bg-[#002614] text-white lg:aspect-[21/9] lg:max-h-[780px]">
        {/* Mobile/Tablet: Full 16:9 uncropped photo on top */}
        <div className="relative aspect-[16/9] w-full overflow-hidden lg:hidden">
          <img
            src="/images/hero-roastery.webp"
            alt={t("Seduhan kopi specialty dan biji kopi sangrai Tanabrew", "Specialty coffee brewing and roasted beans at Tanabrew")}
            fetchPriority="high"
            decoding="async"
            className="h-full w-full object-cover"
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#002614] to-transparent" />
        </div>

        {/* Desktop: Full-bleed 21:9 uncropped background with light left green gradient */}
        <div aria-hidden="true" className="hidden lg:block absolute inset-0">
          <img
            src="/images/hero-roastery-desktop.webp"
            alt={t("Seduhan kopi specialty dan biji kopi sangrai Tanabrew", "Specialty coffee brewing and roasted beans at Tanabrew")}
            fetchPriority="high"
            decoding="async"
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#001F10]/85 via-[#002614]/45 via-40% to-transparent" />
        </div>

        {/* Text & CTA Overlay */}
        <div className="relative z-10 mx-auto w-full max-w-7xl flex-1 flex flex-col justify-center px-4 pt-4 pb-10 sm:px-6 sm:py-10 lg:px-8 lg:py-14">
          <div className="max-w-xl space-y-4">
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
              className="font-display text-[clamp(2rem,4vw,3.4rem)] font-normal tracking-tight leading-[1.14] pb-1 text-white"
            >
              {t("Kopi segar pilihan dari roastery kami", "Freshly roasted beans from our roastery")}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.1, delay: 0.38, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-xl text-sm sm:text-base text-[#F4F7F3] leading-relaxed"
            >
              {t(
                "Cek stok roastery secara langsung, pilih ukuran kemasan yang sesuai, dan pesan lewat WhatsApp bersama tim kami.",
                "Check live roastery availability, pick your preferred bag size, and order seamlessly via WhatsApp."
              )}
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
                {t("Jelajahi Katalog", "Explore Shop")}
              </Link>
              <Link
                to="/wholesale"
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-white/40 bg-[#00381E]/60 px-5 py-2.5 text-sm font-medium text-white hover:bg-[#00381E] active:scale-95 transition-all"
              >
                {t("Suplai Kafe (B2B)", "Wholesale (B2B)")}
              </Link>
            </motion.div>
          </div>
        </div>

        <div className="relative z-10">
          <ElasticWaveDivider fillColor="#F4F7F3" className="lg:-mt-6" />
        </div>
      </section>

      {/* Brew Category Showcase — 3 compact centered columns on Mobile (no horizontal swipe!) */}
      <section className="relative overflow-hidden bg-[#F4F7F3] text-[#111A14] pt-6 pb-10 sm:pt-10 sm:pb-14">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <img
            src="/images/bg-brew-methods.webp"
            alt=""
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover object-center opacity-75"
          />
          <div className="absolute inset-0 bg-[#F4F7F3]/45" />
        </div>
        <div className="relative z-10 mx-auto max-w-7xl px-3 sm:px-6 lg:px-8 space-y-5 sm:space-y-6">
          <RevealText>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#00512C]">
              {t("Pilih Sesuai Cara Seduh", "Shop by Brew Method")}
            </p>
            <h2 className="mt-1 font-display text-2xl sm:text-4xl font-normal tracking-tight leading-[1.15] text-[#00381E]">
              {t("Espresso, filter, atau pelengkap kedai", "Espresso, filter, or cafe essentials")}
            </h2>
          </RevealText>

          <div className="grid grid-cols-3 gap-2.5 sm:gap-6">
            {brewCollections.map((col, idx) => (
              <RevealText key={col.key} delay={idx * 0.1}>
                <Link
                  to={col.to}
                  className="group block rounded-xl sm:rounded-2xl border border-[#00381E]/10 bg-white/95 p-1.5 sm:p-3 shadow-sm hover:shadow-md active:scale-[0.96] transition-all duration-200"
                >
                  <div className="relative aspect-square w-full overflow-hidden rounded-lg sm:rounded-xl bg-[#EAE5DC]">
                    {col.img ? (
                      <ProgressiveImage
                        src={getOptimizedImageUrl(col.img, { width: 520, cropFill: true, quality: "good" })}
                        alt={col.title}
                        priority
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center p-2 sm:p-6 text-center">
                        <span className="font-display text-sm sm:text-2xl text-[#00381E]/80 leading-tight">
                          {col.title}
                        </span>
                      </div>
                    )}
                    <span
                      className={`absolute top-1.5 left-1.5 sm:top-3 sm:left-3 rounded px-1.5 py-0.5 sm:px-2.5 sm:py-1 text-[8px] sm:text-[10px] font-bold uppercase tracking-wider ${col.badgeStyle}`}
                    >
                      {col.badge}
                    </span>
                  </div>
                  <div className="pt-2 sm:pt-3 space-y-0.5">
                    <div className="flex items-center justify-between gap-1">
                      <h3 className="font-display text-xs sm:text-xl font-normal text-[#111A14] group-hover:text-[#00512C] transition-colors truncate">
                        {col.title}
                      </h3>
                      <ArrowRight
                        size={14}
                        className="hidden sm:block text-[#3E5244] transition-transform duration-300 group-hover:translate-x-1 shrink-0"
                      />
                    </div>
                    <p className="hidden sm:block text-sm text-[#3E5244]">{col.desc}</p>
                    {!loading && col.count > 0 && (
                      <p className="text-[10px] sm:text-xs text-[#3E5244]/85 tabular-nums leading-tight">
                        {col.count} {col.unit}
                        {col.minPrice > 0 && (
                          <span className="block sm:inline">
                            <span className="hidden sm:inline"> · </span>
                            {t("mulai", "from")} {formatRupiah(col.minPrice)}
                          </span>
                        )}
                      </p>
                    )}
                  </div>
                </Link>
              </RevealText>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products Preview */}
      <section className="relative overflow-hidden border-t border-[#00381E]/10 bg-[#F4F7F3] text-[#111A14] pt-8 pb-12 sm:pt-12 sm:pb-16">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <img
            src="/images/bg-featured-stock.webp"
            alt=""
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover object-center opacity-75"
          />
          <div className="absolute inset-0 bg-[#F4F7F3]/50" />
        </div>
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <RevealText>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#00512C]">
                {t("Katalog Pilihan", "Featured Roasts")}
              </p>
              <h2 className="mt-1 font-display text-2xl sm:text-4xl font-normal tracking-tight leading-[1.15] text-[#00381E]">
                {t("Stok siap kirim hari ini", "Ready to ship today")}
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
                {t("Muat Ulang", "Reload")}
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
                  <span>{t(`Lihat semua ${products.length} produk`, `View all ${products.length} products`)}</span>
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
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 space-y-6">
          <div className="rounded-2xl bg-white border border-[#00381E]/15 p-6 sm:p-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <RevealText className="max-w-xl space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#00512C]">
                {t("Eceran & Suplai Kedai (B2B)", "Retail & Wholesale Supply (B2B)")}
              </p>
              <h2 className="font-display text-2xl sm:text-4xl font-normal tracking-tight leading-[1.15] text-[#00381E]">
                {t("Butuh suplai kopi rutin untuk kafe atau hotel?", "Need consistent coffee supply for your cafe or hotel?")}
              </h2>
              <p className="text-sm text-[#3E5244] leading-relaxed">
                {t(
                  "Tersedia harga khusus mitra kedai kopi dari Yogyakarta & Lombok. Konsultasikan profil sangrai yang pas langsung via WhatsApp.",
                  "Special wholesale pricing available from our Yogyakarta & Lombok hubs. Discuss your ideal roast profile directly via WhatsApp."
                )}
              </p>
            </RevealText>

            <div className="flex flex-wrap gap-3 shrink-0">
              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                  t(
                    "Halo Tanabrew Roastery, saya ingin konsultasi suplai kopi B2B / harga khusus kafe.",
                    "Hello Tanabrew Roastery, I would like to inquire about wholesale / B2B coffee supply."
                  )
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#D98A2B] px-5 py-2.5 text-sm font-bold text-[#111A14] hover:brightness-95 transition-all"
              >
                <MessageCircle size={17} />
                {t("Chat WhatsApp Admin", "Chat Admin on WhatsApp")}
              </a>
              <Link
                to="/panduan-seduh"
                className="inline-flex min-h-[44px] items-center rounded-lg border border-[#00381E]/25 px-5 py-2.5 text-sm font-medium text-[#00381E] hover:bg-[#F4F7F3] transition-colors"
              >
                {t("Lihat Panduan Seduh", "View Brew Guides")}
              </Link>
            </div>
          </div>

          {(() => {
            const leftPick = pickShowcaseProduct(products, "espresso");
            const rightPick = pickShowcaseProduct(products, "filter", leftPick?.id);
            const cards = [
              leftPick && {
                key: `b2b-left-${leftPick.id}`,
                badge: "Espresso",
                title: leftPick.nama_barang,
                subtitle: leftPick.origin_region || t("Lihat detail kopi", "View coffee details"),
                imageUrl: leftPick.image_url,
                to: `/produk/${leftPick.id}`,
              },
              rightPick && {
                key: `b2b-right-${rightPick.id}`,
                badge: "Filter",
                title: rightPick.nama_barang,
                subtitle: rightPick.origin_region || t("Lihat detail kopi", "View coffee details"),
                imageUrl: rightPick.image_url,
                to: `/produk/${rightPick.id}`,
              },
            ].filter((c): c is NonNullable<typeof c> => Boolean(c));

            return cards.length > 0 ? <ScrollSlideMiniCards items={cards} /> : null;
          })()}
        </div>
      </section>
    </div>
  );
}
