import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Search, RefreshCw, AlertCircle, Package, X } from "lucide-react";
import { inferBrewCategory, type PublicProduct } from "@/lib/storeApi";
import { useLanguage } from "@/lib/i18n";
import { ProductCard } from "@/components/ProductCard";
import { RevealText } from "@/components/RevealText";

interface CatalogPageProps {
  products: PublicProduct[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onQuickAdd: (product: PublicProduct) => void;
}

export function CatalogPage({
  products,
  loading,
  error,
  onRetry,
  onQuickAdd,
}: CatalogPageProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeBrew = searchParams.get("brew") || "semua";
  const [searchQuery, setSearchQuery] = useState("");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [visibleCount, setVisibleCount] = useState(16);
  const { t } = useLanguage();

  useEffect(() => {
    setVisibleCount(16);
  }, [activeBrew, inStockOnly, searchQuery]);

  const brewTabs = [
    { key: "semua", label: t("Semua", "All") },
    { key: "espresso", label: "Espresso" },
    { key: "filter", label: "Filter" },
    { key: "other", label: t("Sirup & Bahan", "Syrups & Pantry") },
  ];

  const setBrewTab = (key: string) => {
    if (key === "semua") {
      setSearchParams({});
    } else {
      setSearchParams({ brew: key });
    }
  };

  const filteredProducts = useMemo(() => {
    const kw = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      const brewMatch = activeBrew === "semua" || inferBrewCategory(p) === activeBrew;
      const stockMatch = !inStockOnly || p.total_stok > 0;
      const kwMatch =
        !kw ||
        p.nama_barang.toLowerCase().includes(kw) ||
        p.web_description.toLowerCase().includes(kw) ||
        (p.origin_region || "").toLowerCase().includes(kw) ||
        (p.tasting_notes || "").toLowerCase().includes(kw);
      return brewMatch && stockMatch && kwMatch;
    });

    return [...list].sort((a, b) => {
      const aReady = a.total_stok > 0 ? 0 : 1;
      const bReady = b.total_stok > 0 ? 0 : 1;
      if (aReady !== bReady) return aReady - bReady;
      return a.nama_barang.localeCompare(b.nama_barang, "id");
    });
  }, [products, activeBrew, inStockOnly, searchQuery]);

  return (
    <section className="bg-[#F4F7F3] text-[#111A14] py-8 sm:py-12 min-h-[70vh]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-end">
          <RevealText className="lg:col-span-7 space-y-1.5">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#00512C]">
              {t("Katalog Roastery", "Roastery Catalog")}
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-normal tracking-tight leading-[1.15] text-[#00381E]">
              {t("Semua kopi & bahan seduh", "All coffees & pantry essentials")}
            </h1>
          </RevealText>

          <div className="lg:col-span-5">
            <div className="relative">
              <Search
                size={17}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#3E5244]"
              />
              <input
                id="catalog-search"
                type="search"
                aria-label={t("Cari produk Tanabrew", "Search Tanabrew products")}
                placeholder={t("Cari nama kopi, asal, atau bahan...", "Search coffee, origin, or syrups...")}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-[#00381E]/25 bg-white pl-10 pr-10 text-sm text-[#111A14] placeholder:text-[#3E5244]/75"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label={t("Hapus pencarian", "Clear search")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-[#3E5244] hover:bg-[#DCEADF]/60"
                >
                  <X size={15} />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Single-row crisp filter bar (never wraps into tall 2-line oval) */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div
            role="tablist"
            aria-label={t("Filter jenis seduh", "Filter by brew type")}
            className="inline-flex flex-nowrap overflow-x-auto max-w-full items-center gap-1 rounded-full border border-[#00381E]/15 bg-white p-1"
          >
            {brewTabs.map((tab) => {
              const active = activeBrew === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setBrewTab(tab.key)}
                  className={`relative whitespace-nowrap min-h-[34px] rounded-full px-3 sm:px-4 py-1 text-xs sm:text-sm font-medium transition-colors duration-300 ${
                    active ? "text-white" : "text-[#111A14] hover:text-[#00512C]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="katalog-brew-pill"
                      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute inset-0 rounded-full bg-[#00381E]"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            aria-pressed={inStockOnly}
            onClick={() => setInStockOnly((prev) => !prev)}
            className={`min-h-[38px] rounded-full border px-4 py-1.5 text-xs font-medium transition-all duration-300 ${
              inStockOnly
                ? "border-[#00381E] bg-[#DCEADF] text-[#00381E]"
                : "border-[#00381E]/20 bg-white text-[#3E5244] hover:bg-[#DCEADF]/40"
            }`}
          >
            {inStockOnly
              ? t("Menampilkan stok tersedia", "Showing in-stock only")
              : t("Semua stok", "All stock")}
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((idx) => (
              <div key={idx} className="space-y-2.5 animate-pulse">
                <div className="aspect-square rounded-xl bg-[#DCEADF]/70" />
                <div className="h-4 w-3/4 rounded bg-[#DCEADF]" />
                <div className="h-3.5 w-1/2 rounded bg-[#DCEADF]/70" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-800/20 bg-white p-8 text-center space-y-4 max-w-xl mx-auto">
            <AlertCircle size={32} className="mx-auto text-red-700" />
            <p className="text-sm text-[#3E5244]">{error}</p>
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#00381E] px-5 py-2.5 text-sm font-medium text-white"
            >
              <RefreshCw size={16} />
              {t("Muat Ulang Katalog", "Reload Catalog")}
            </button>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#00381E]/25 bg-white p-10 text-center space-y-3 max-w-xl mx-auto">
            <Package size={32} className="mx-auto text-[#00512C]" />
            <h2 className="text-lg font-medium text-[#111A14]">
              {t("Produk tidak ditemukan", "No products found")}
            </h2>
            <p className="text-sm text-[#3E5244]">
              {t("Coba ubah kata kunci atau pilih tab Semua.", "Try adjusting your search or selecting All.")}
            </p>
            <button
              type="button"
              onClick={() => {
                setBrewTab("semua");
                setSearchQuery("");
                setInStockOnly(false);
              }}
              className="rounded-lg bg-[#00381E] px-5 py-2 text-sm font-medium text-white"
            >
              {t("Tampilkan Semua Produk", "Show All Products")}
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
              {filteredProducts.slice(0, visibleCount).map((product, index) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  index={index}
                  onQuickAdd={onQuickAdd}
                />
              ))}
            </div>
            {filteredProducts.length > visibleCount && (
              <div className="flex justify-center pt-2">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + 16)}
                  className="min-h-[44px] rounded-lg border border-[#00381E]/25 bg-white px-6 py-2.5 text-sm font-semibold text-[#00381E] hover:bg-[#DCEADF]/50 transition-colors"
                >
                  {t(
                    `Muat Lebih Banyak (${filteredProducts.length - visibleCount} lagi)`,
                    `Load More (${filteredProducts.length - visibleCount} more)`
                  )}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
