import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ChevronDown, Check, Minus, Plus, ZoomIn, X } from "lucide-react";
import {
  formatRupiah,
  getOptimizedImageUrl,
  GRIND_OPTIONS,
  inferBrewCategory,
  isCoffeeBeanProduct,
  type PublicProduct,
} from "@/lib/storeApi";
import { useLanguage } from "@/lib/i18n";
import { ProgressiveImage } from "@/components/ProgressiveImage";

interface ProductDetailPageProps {
  products: PublicProduct[];
  loading: boolean;
  onAddToCart: (
    product: PublicProduct,
    qty: number,
    grind: string,
    variantLabel: string,
    unitPrice: number
  ) => void;
}

export function ProductDetailPage({
  products,
  loading,
  onAddToCart,
}: ProductDetailPageProps) {
  const { id } = useParams<{ id: string }>();
  const { t } = useLanguage();
  const product = products.find((p) => p.id === id);

  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [grind, setGrind] = useState<string>(GRIND_OPTIONS[0].value);
  const [qty, setQty] = useState(1);
  const [notesOpen, setNotesOpen] = useState(true);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    setSelectedVariantIdx(0);
    setGrind(GRIND_OPTIONS[0].value);
    setQty(1);
    setLightboxOpen(false);
  }, [id]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [lightboxOpen]);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12 animate-pulse">
          <div className="md:col-span-6 aspect-square rounded-2xl bg-[#DCEADF]/60" />
          <div className="md:col-span-6 space-y-4">
            <div className="h-8 w-3/4 rounded bg-[#DCEADF]" />
            <div className="h-4 w-1/2 rounded bg-[#DCEADF]/70" />
            <div className="h-24 w-full rounded bg-[#DCEADF]/50" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-3xl text-[#00381E]">Produk tidak ditemukan</h1>
        <p className="text-sm text-[#3E5244]">
          Produk mungkin sudah dihapus atau sedang tidak ditampilkan di katalog.
        </p>
        <Link
          to="/katalog"
          className="inline-flex items-center gap-2 rounded-lg bg-[#00381E] px-5 py-2.5 text-sm font-medium text-white"
        >
          <ArrowLeft size={16} />
          Kembali ke Katalog
        </Link>
      </div>
    );
  }

  const isCoffee = isCoffeeBeanProduct(product);
  const brewCat = inferBrewCategory(product);
  const outOfStock = product.total_stok <= 0;
  const maxQty = outOfStock ? 0 : Math.max(1, product.total_stok);

  const variants =
    product.web_variants && product.web_variants.length > 0
      ? product.web_variants
      : product.web_weight
      ? [{ label: product.web_weight, price: product.harga }]
      : [];

  const activeVariant = variants[selectedVariantIdx];
  const unitPrice = activeVariant ? activeVariant.price : product.harga;
  const activeVariantLabel = activeVariant ? activeVariant.label : product.web_weight || "";

  const notesList = product.tasting_notes
    ? product.tasting_notes
        .split(",")
        .map((n) => n.trim())
        .filter(Boolean)
    : [];

  const specs = [
    { label: "Origin", value: product.origin_region },
    { label: "Process", value: product.coffee_process },
    { label: "Varietal", value: product.varietal },
    { label: "Altitude", value: product.altitude },
    { label: "Roast Profile", value: product.roast_profile },
    { label: "Kategori", value: product.kategori },
  ].filter((s) => s.value && s.value.trim().length > 0);

  return (
    <section className="bg-[#F4F7F3] text-[#111A14] py-8 sm:py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-6">
        <Link
          to="/katalog"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#00512C] hover:underline"
        >
          <ArrowLeft size={15} />
          {t("Kembali ke Katalog", "Back to Shop")}
        </Link>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:items-start">
          {/* Strict 1:1 square on all screen sizes + tap to open high-res Lightbox */}
          <div className="md:col-span-6">
            <div className="relative aspect-square w-full max-w-[300px] sm:max-w-[380px] md:max-w-none mx-auto overflow-hidden rounded-2xl bg-[#EAE5DC]">
              {product.image_url ? (
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  aria-label={t(`Perbesar foto ${product.nama_barang}`, `Zoom ${product.nama_barang} photo`)}
                  className="group relative block h-full w-full cursor-zoom-in focus:outline-none"
                >
                  <ProgressiveImage
                    src={getOptimizedImageUrl(product.image_url, { width: 1200, cropFill: true, quality: "best" })}
                    alt={product.nama_barang}
                    priority
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                  <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-[11px] font-semibold text-[#111A14] shadow-sm">
                    <ZoomIn size={14} />
                    <span>{t("Lihat Foto", "Zoom")}</span>
                  </span>
                </button>
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center">
                  <p className="font-display text-2xl text-[#00381E]">
                    {product.nama_barang}
                  </p>
                  <span className="mt-2 text-xs text-[#3E5244]">
                    {t("Foto produk belum diunggah", "Product photo not uploaded yet")}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Info & Purchase Column */}
          <div className="md:col-span-6 space-y-5">
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                {brewCat !== "other" && (
                  <span
                    className={`rounded px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                      brewCat === "espresso"
                        ? "bg-[#111A14] text-[#D98A2B]"
                        : "bg-[#f0e6d3] text-[#7a5c38]"
                    }`}
                  >
                    {brewCat === "espresso" ? "ESPRESSO" : "FILTER"}
                  </span>
                )}
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                    outOfStock ? "bg-red-100 text-red-800" : "bg-[#DCEADF] text-[#00381E]"
                  }`}
                >
                  {outOfStock ? t("Stok Habis", "Sold Out") : t(`Stok Tersedia: ${product.total_stok}`, `In Stock: ${product.total_stok}`)}
                </span>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl font-normal tracking-tight leading-[1.15] text-[#111A14]">
                {product.nama_barang}
              </h1>

              {notesList.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {notesList.map((note) => (
                    <span
                      key={note}
                      className="rounded-full border border-[#00381E]/20 bg-white px-3 py-1 text-xs text-[#3E5244]"
                    >
                      {note}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {product.web_description && (
              <p className="text-sm text-[#3E5244] leading-relaxed">
                {product.web_description}
              </p>
            )}

            {/* Weight Variants */}
            {variants.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wide text-[#00512C]">
                  {t("Ukuran Kemasan", "Bag Size")}
                </p>
                <div className="flex flex-wrap gap-2">
                  {variants.map((v, idx) => {
                    const selected = idx === selectedVariantIdx;
                    return (
                      <button
                        key={v.label}
                        type="button"
                        onClick={() => setSelectedVariantIdx(idx)}
                        className={`min-h-[40px] rounded-lg border px-4 py-1.5 text-xs font-semibold transition-all duration-200 ${
                          selected
                            ? "border-[#00381E] bg-[#00381E] text-white"
                            : "border-[#00381E]/25 bg-white text-[#111A14] hover:bg-[#DCEADF]/40"
                        }`}
                      >
                        {v.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Grind Selector (Coffee Beans only) */}
            {isCoffee && (
              <div className="space-y-1.5">
                <label
                  htmlFor="detail-grind"
                  className="block text-xs font-bold uppercase tracking-wide text-[#00512C]"
                >
                  {t("Pilih Gilingan", "Grind Type")}
                </label>
                <select
                  id="detail-grind"
                  value={grind}
                  onChange={(e) => setGrind(e.target.value)}
                  disabled={outOfStock}
                  className="w-full min-h-[44px] rounded-xl border border-[#00381E]/25 bg-white px-3.5 text-sm font-medium text-[#111A14]"
                >
                  {GRIND_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Price & Add to Cart */}
            <div className="border-t border-b border-[#00381E]/15 py-4 space-y-4">
              <div className="flex items-baseline justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-[#3E5244]">
                  {t("Harga", "Price")} {activeVariantLabel ? `(${activeVariantLabel})` : ""}
                </span>
                <span className="font-display text-3xl font-normal tabular-nums text-[#00381E]">
                  {formatRupiah(unitPrice)}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div className="inline-flex items-center rounded-xl border border-[#00381E]/20 bg-white">
                  <button
                    type="button"
                    disabled={outOfStock || qty <= 1}
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    aria-label="Kurangi jumlah"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-l-xl hover:bg-[#DCEADF] disabled:opacity-40"
                  >
                    <Minus size={15} />
                  </button>
                  <span className="min-w-[2.25rem] text-center text-sm font-bold">
                    {outOfStock ? 0 : qty}
                  </span>
                  <button
                    type="button"
                    disabled={outOfStock || qty >= maxQty}
                    onClick={() => setQty((q) => Math.min(maxQty, q + 1))}
                    aria-label="Tambah jumlah"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-r-xl hover:bg-[#DCEADF] disabled:opacity-40"
                  >
                    <Plus size={15} />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={outOfStock}
                  onClick={() =>
                    onAddToCart(
                      product,
                      qty,
                      isCoffee ? grind : "",
                      activeVariantLabel,
                      unitPrice
                    )
                  }
                  className="flex-1 min-h-[46px] rounded-xl bg-[#00381E] px-5 py-3 text-sm font-semibold text-white hover:bg-[#00512C] active:scale-[0.98] transition-all disabled:bg-[#DCEADF] disabled:text-[#3E5244] disabled:cursor-not-allowed"
                >
                  {outOfStock ? t("Stok Habis", "Sold Out") : t("Tambah ke Pesanan", "Add to Cart")}
                </button>
              </div>
            </div>

            {/* Coffee Specs Grid */}
            {specs.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 rounded-xl border border-[#00381E]/15 bg-white p-4 text-xs">
                {specs.map((spec) => (
                  <div key={spec.label}>
                    <span className="block text-[10px] uppercase tracking-wider text-[#3E5244]">
                      {spec.label}
                    </span>
                    <span className="font-semibold text-[#111A14]">{spec.value}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Fulfillment bullets */}
            <ul className="space-y-1.5 text-xs text-[#3E5244]">
              <li className="flex items-center gap-2">
                <Check size={14} className="text-[#00512C]" />
                <span>{t("Konfirmasi pengiriman & pembayaran langsung bersama admin WhatsApp", "Delivery & payment confirmation directly with our WhatsApp team")}</span>
              </li>
            </ul>

            {/* Roaster Notes Accordion */}
            {product.roaster_notes && (
              <div className="rounded-xl border border-[#00381E]/15 bg-white overflow-hidden">
                <button
                  type="button"
                  onClick={() => setNotesOpen((prev) => !prev)}
                  className="flex w-full items-center justify-between px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-[#00381E]"
                >
                  <span>{t("Catatan Roaster", "Roaster Notes")}</span>
                  <motion.span
                    animate={{ rotate: notesOpen ? 180 : 0 }}
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <ChevronDown size={16} />
                  </motion.span>
                </button>
                <AnimatePresence initial={false}>
                  {notesOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="border-t border-[#00381E]/10 px-4 py-3 text-xs sm:text-sm text-[#3E5244] leading-relaxed">
                        {product.roaster_notes}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* High-resolution Lightbox Zoom Modal */}
      <AnimatePresence>
        {lightboxOpen && product.image_url && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            role="dialog"
            aria-modal="true"
            aria-label={t(`Foto penuh ${product.nama_barang}`, `Full photo of ${product.nama_barang}`)}
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#111A14]/95 p-4"
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label={t("Tutup foto", "Close photo")}
              className="absolute right-4 top-4 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 transition-colors"
            >
              <X size={20} />
            </button>
            <img
              src={getOptimizedImageUrl(product.image_url, { width: 1600, quality: "best" })}
              alt={product.nama_barang}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[88vh] max-w-[94vw] rounded-xl object-contain shadow-2xl"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
