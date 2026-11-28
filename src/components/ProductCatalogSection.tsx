import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Search, RefreshCw, AlertCircle, Package } from "lucide-react";
import { formatRupiah, GRIND_OPTIONS, type PublicProduct } from "@/lib/storeApi";
import { ProductDetailModal } from "@/components/ProductDetailModal";

interface ProductCatalogSectionProps {
  products: PublicProduct[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onAddToCart: (product: PublicProduct, qty: number, grind: string) => void;
}

/** Derive brew-type badge from brew_type, kategori, or divisi label. */
function getBrewBadge(product: PublicProduct): { label: string; style: string } | null {
  const src = `${product.brew_type || ""} ${product.kategori} ${product.divisi}`.toLowerCase();
  if (src.includes("espresso")) {
    return { label: "ESPRESSO", style: "bg-[#111A14] text-[#D98A2B]" };
  }
  if (src.includes("filter") || src.includes("pour") || src.includes("v60")) {
    return { label: "FILTER", style: "bg-[#f0e6d3] text-[#7a5c38]" };
  }
  return null;
}

interface ProductCardProps {
  product: PublicProduct;
  index: number;
  onAddToCart: (product: PublicProduct, qty: number, grind: string) => void;
  onOpenDetail: (product: PublicProduct) => void;
}

function ProductCard({ product, index, onAddToCart, onOpenDetail }: ProductCardProps) {
  const [qty, setQty] = useState(1);
  const [grind, setGrind] = useState<string>(GRIND_OPTIONS[0].value);

  const outOfStock = product.total_stok <= 0;
  const brewBadge = getBrewBadge(product);
  const maxQty = outOfStock ? 0 : Math.max(1, product.total_stok);
  const notesList = product.tasting_notes
    ? product.tasting_notes
        .split(",")
        .map((n) => n.trim())
        .filter(Boolean)
        .slice(0, 3)
    : [];

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{
        duration: 0.42,
        delay: Math.min((index % 3) * 0.07, 0.2),
        ease: [0.16, 1, 0.3, 1],
      }}
      className="flex flex-col rounded-[20px] border border-[#00381E]/10 bg-white overflow-hidden shadow-[0_6px_20px_rgba(0,56,30,0.07)] hover:shadow-[0_12px_32px_rgba(0,56,30,0.12)] transition-shadow"
    >
      {/* Image — 4:5 ratio, cream background */}
      <button
        type="button"
        onClick={() => onOpenDetail(product)}
        aria-label={`Lihat detail ${product.nama_barang}`}
        className="relative aspect-[4/5] w-full overflow-hidden bg-[#f4f1ec] group text-left"
      >
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.nama_barang}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-[600ms] ease-out group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 text-[#3E5244] px-6 text-center">
            <div className="rounded-2xl border border-[#00381E]/20 p-4 bg-white/60">
              <p className="font-display text-lg font-bold uppercase tracking-wide text-[#00381E] leading-tight">
                {product.nama_barang}
              </p>
            </div>
            <span className="text-[11px] text-[#3E5244]/70">Foto produk belum tersedia</span>
          </div>
        )}

        {/* Badge top-left: kategori */}
        {product.kategori && (
          <span className="absolute top-3 left-3 rounded-md bg-white/85 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#00381E] backdrop-blur-sm">
            {product.kategori}
          </span>
        )}

        {/* Badge top-right: brew type */}
        {brewBadge && (
          <span
            className={`absolute top-3 right-3 rounded-md px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${brewBadge.style}`}
          >
            {brewBadge.label}
          </span>
        )}

        {/* Badge bottom-left: stok live pill */}
        <span
          className={`absolute bottom-3 left-3 rounded-full px-3 py-1 text-[10px] font-bold ${
            outOfStock
              ? "bg-red-600 text-white"
              : "bg-[#00381E] text-white"
          }`}
        >
          {outOfStock ? "Stok Habis" : `Stok: ${product.total_stok}`}
        </span>
      </button>

      {/* Card body */}
      <div className="flex flex-1 flex-col gap-3 p-4 sm:p-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-display text-xl font-bold uppercase tracking-tight text-[#111A14] leading-snug">
              {product.nama_barang}
            </h3>
            {(product.origin_region || product.divisi) && (
              <p className="mt-0.5 text-xs text-[#3E5244]">
                {[product.origin_region, product.divisi].filter(Boolean).join(" / ")}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => onOpenDetail(product)}
            className="shrink-0 min-h-[36px] rounded-md px-2 py-1 text-xs font-bold text-[#00512C] hover:bg-[#DCEADF] transition-colors"
          >
            Detail
          </button>
        </div>

        {notesList.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {notesList.map((note) => (
              <span
                key={note}
                className="rounded-full border border-[#00381E]/20 bg-[#F4F7F3] px-2.5 py-0.5 text-[11px] font-semibold text-[#00381E]"
              >
                {note}
              </span>
            ))}
          </div>
        )}

        {product.web_description && (
          <p className="text-sm text-[#3E5244] leading-relaxed line-clamp-3">
            {product.web_description}
          </p>
        )}

        {/* Grind selector */}
        <div className="space-y-1">
          <label
            htmlFor={`grind-${product.id}`}
            className="text-[11px] font-bold uppercase tracking-wide text-[#00512C]"
          >
            Pilih Gilingan
          </label>
          <select
            id={`grind-${product.id}`}
            value={grind}
            onChange={(e) => setGrind(e.target.value)}
            disabled={outOfStock}
            className="w-full min-h-[40px] rounded-lg border border-[#00381E]/25 bg-[#F4F7F3] px-3 text-xs font-semibold text-[#111A14] focus:outline-none focus:ring-2 focus:ring-[#00381E]/30 disabled:opacity-50"
          >
            {GRIND_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Price + qty row */}
        <div className="mt-auto space-y-3 border-t border-[#00381E]/10 pt-3">
          <div className="flex items-baseline justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-[#3E5244]">
              Harga
            </span>
            <span className="font-display text-2xl font-bold tabular-nums text-[#00381E]">
              {formatRupiah(product.harga)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex items-center rounded-lg border border-[#00381E]/20 bg-[#F4F7F3]">
              <button
                type="button"
                disabled={outOfStock || qty <= 1}
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                aria-label={`Kurangi jumlah ${product.nama_barang}`}
                className="inline-flex h-11 w-11 items-center justify-center rounded-l-lg text-[#111A14] hover:bg-[#DCEADF] disabled:opacity-40 text-lg font-bold"
              >
                -
              </button>
              <span className="min-w-[2.25rem] text-center text-sm font-bold">
                {outOfStock ? 0 : qty}
              </span>
              <button
                type="button"
                disabled={outOfStock || qty >= maxQty}
                onClick={() => setQty((q) => Math.min(maxQty, q + 1))}
                aria-label={`Tambah jumlah ${product.nama_barang}`}
                className="inline-flex h-11 w-11 items-center justify-center rounded-r-lg text-[#111A14] hover:bg-[#DCEADF] disabled:opacity-40 text-lg font-bold"
              >
                +
              </button>
            </div>

            <button
              type="button"
              disabled={outOfStock}
              onClick={() => onAddToCart(product, qty, grind)}
              className="flex-1 min-h-[44px] rounded-lg bg-[#00381E] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#00512C] transition-colors disabled:bg-[#DCEADF] disabled:text-[#3E5244] disabled:cursor-not-allowed"
            >
              {outOfStock ? "Stok Habis" : "Tambah ke Pesanan"}
            </button>
          </div>
        </div>
      </div>
    </motion.article>
  );
}

export function ProductCatalogSection({
  products,
  loading,
  error,
  onRetry,
  onAddToCart,
}: ProductCatalogSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const [searchQuery, setSearchQuery] = useState("");
  const [detailProduct, setDetailProduct] = useState<PublicProduct | null>(null);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(products.map((p) => p.kategori).filter(Boolean)));
    return ["Semua", ...unique];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const kw = searchQuery.trim().toLowerCase();
    return products.filter((product) => {
      const catMatch =
        selectedCategory === "Semua" || product.kategori === selectedCategory;
      const kwMatch =
        !kw ||
        product.nama_barang.toLowerCase().includes(kw) ||
        product.web_description.toLowerCase().includes(kw);
      return catMatch && kwMatch;
    });
  }, [products, selectedCategory, searchQuery]);

  return (
    <section
      id="katalog"
      className="bg-[#F4F7F3] text-[#111A14] pt-10 pb-20 sm:pt-14 sm:pb-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end"
        >
          <div className="lg:col-span-7 space-y-3">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#00512C]">
              Katalog Stok Langsung
            </p>
            <h2 className="font-display text-4xl sm:text-6xl font-bold uppercase tracking-tight leading-[0.95] text-[#00381E]">
              Kopi &amp; Produk Pilihan Kami
            </h2>
          </div>

          <div className="lg:col-span-5 space-y-3">
            <p className="text-sm sm:text-base text-[#3E5244] leading-relaxed">
              Jumlah stok di bawah tersinkron langsung dengan sistem roastery Tanabrew. Pilih produk, tentukan jumlahnya, lalu konfirmasi lewat WhatsApp.
            </p>
            <div className="relative">
              <Search
                size={17}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#3E5244]"
              />
              <input
                id="catalog-search"
                name="catalog-search"
                type="search"
                aria-label="Cari produk Tanabrew"
                placeholder="Cari kopi atau produk..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-[#00381E]/25 bg-white pl-10 pr-4 text-sm text-[#111A14] placeholder:text-[#3E5244]/75"
              />
            </div>
          </div>
        </motion.div>

        {!loading && !error && products.length > 0 && (
          <div
            role="tablist"
            aria-label="Filter kategori produk"
            className="flex flex-wrap items-center gap-2"
          >
            {categories.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(category)}
                  className={`min-h-[44px] rounded-full px-4 py-2 text-xs sm:text-sm font-bold transition-colors border ${
                    active
                      ? "bg-[#00381E] text-white border-[#00381E]"
                      : "bg-white text-[#111A14] border-[#00381E]/20 hover:bg-[#DCEADF]"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        )}

        {loading ? (
          <div className="space-y-4" aria-live="polite">
            <p className="text-sm font-semibold text-[#00512C]">
              Memuat daftar produk dan stok terbaru...
            </p>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="rounded-[20px] border border-[#00381E]/10 bg-white overflow-hidden animate-pulse"
                >
                  <div className="aspect-[4/5] bg-[#DCEADF]/60" />
                  <div className="p-5 space-y-3">
                    <div className="h-5 w-2/3 rounded bg-[#DCEADF]" />
                    <div className="h-4 w-1/2 rounded bg-[#DCEADF]/70" />
                    <div className="h-11 w-full rounded-lg bg-[#DCEADF]" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : error ? (
          <div
            role="alert"
            className="rounded-[20px] border border-red-800/20 bg-white p-8 text-center space-y-4 max-w-xl mx-auto"
          >
            <AlertCircle size={32} className="mx-auto text-red-700" />
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-[#111A14]">
                Katalog produk gagal dimuat
              </h3>
              <p className="text-sm text-[#3E5244]">
                {error} Periksa koneksi internet Anda lalu muat ulang, atau hubungi kami langsung lewat WhatsApp.
              </p>
            </div>
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#00381E] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#00512C]"
            >
              <RefreshCw size={16} />
              Muat Ulang Katalog
            </button>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="rounded-[20px] border border-dashed border-[#00381E]/25 bg-white p-10 text-center space-y-3 max-w-xl mx-auto">
            <Package size={32} className="mx-auto text-[#00512C]" />
            <h3 className="text-lg font-bold text-[#111A14]">
              {products.length === 0
                ? "Belum ada produk yang ditampilkan"
                : "Produk yang dicari tidak ditemukan"}
            </h3>
            <p className="text-sm text-[#3E5244]">
              {products.length === 0
                ? "Tim Tanabrew sedang memperbarui daftar produk website. Silakan hubungi WhatsApp kami untuk info stok terbaru."
                : "Coba ubah kata kunci pencarian atau pilih kategori Semua untuk melihat seluruh produk tersedia."}
            </p>
            {products.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("Semua");
                  setSearchQuery("");
                }}
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#00381E] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#00512C]"
              >
                Tampilkan Semua Produk
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                index={index}
                onAddToCart={onAddToCart}
                onOpenDetail={setDetailProduct}
              />
            ))}
          </div>
        )}
      </div>

      <ProductDetailModal
        product={detailProduct}
        onClose={() => setDetailProduct(null)}
        onAddToCart={onAddToCart}
      />
    </section>
  );
}
