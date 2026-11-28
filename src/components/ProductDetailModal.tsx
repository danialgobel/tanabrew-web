import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import {
  formatRupiah,
  GRIND_OPTIONS,
  isCoffeeBeanProduct,
  type PublicProduct,
} from "@/lib/storeApi";

interface ProductDetailModalProps {
  product: PublicProduct | null;
  onClose: () => void;
  onAddToCart: (product: PublicProduct, qty: number, grind: string) => void;
}

export function ProductDetailModal({
  product,
  onClose,
  onAddToCart,
}: ProductDetailModalProps) {
  const [qty, setQty] = useState(1);
  const [grind, setGrind] = useState<string>(GRIND_OPTIONS[0].value);

  useEffect(() => {
    if (!product) return;
    setQty(1);
    setGrind(GRIND_OPTIONS[0].value);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [product, onClose]);

  const isCoffee = product ? isCoffeeBeanProduct(product) : false;
  const outOfStock = (product?.total_stok ?? 0) <= 0;
  const maxQty = outOfStock ? 0 : Math.max(1, product?.total_stok ?? 1);
  const notesList = product?.tasting_notes
    ? product.tasting_notes
        .split(",")
        .map((n) => n.trim())
        .filter(Boolean)
    : [];

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          key="detail-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.38 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#111A14]/75 p-3 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Detail produk ${product.nama_barang}`}
          onClick={onClose}
        >
          <motion.div
            key="detail-panel"
            initial={{ opacity: 0, y: 22, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[24px] border border-[#00381E]/15 bg-[#F4F7F3] text-[#111A14] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup detail produk"
              className="absolute right-3.5 top-3.5 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#00381E]/20 bg-white text-[#111A14] hover:bg-[#DCEADF] transition-colors"
            >
              <X size={18} />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-12">
              <div className="md:col-span-5 bg-[#EAE5DC]">
                <div className="h-44 sm:h-52 md:h-full md:aspect-[4/5] w-full overflow-hidden">
              {product.image_url ? (
                <img
                  src={product.image_url}
                  alt={product.nama_barang}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center text-[#3E5244]">
                  <p className="font-display text-xl font-bold uppercase text-[#00381E]">
                    {product.nama_barang}
                  </p>
                  <span className="mt-2 text-xs text-[#3E5244]/75">
                    Foto produk belum tersedia
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="md:col-span-7 flex flex-col justify-between p-5 sm:p-6 space-y-5 bg-white">
            <div className="space-y-3 pr-8">
              <div className="flex flex-wrap items-center gap-2">
                {product.kategori && (
                  <span className="rounded-md bg-[#DCEADF] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#00381E]">
                    {product.kategori}
                  </span>
                )}
                <span
                  className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                    outOfStock
                      ? "bg-red-100 text-red-800"
                      : "bg-[#00381E] text-white"
                  }`}
                >
                  {outOfStock ? "Stok Habis" : `Stok: ${product.total_stok}`}
                </span>
              </div>

              <h3 className="font-display text-2xl sm:text-3xl font-normal tracking-tight text-[#111A14] leading-tight">
                {product.nama_barang}
              </h3>

              {(product.origin_region || product.roast_profile || product.divisi) && (
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#3E5244]">
                  {product.origin_region && (
                    <span>
                      <strong className="text-[#00512C]">Origin:</strong> {product.origin_region}
                    </span>
                  )}
                  {product.roast_profile && (
                    <span>
                      <strong className="text-[#00512C]">Roast:</strong> {product.roast_profile}
                    </span>
                  )}
                  {product.divisi && (
                    <span>
                      <strong className="text-[#00512C]">Divisi:</strong> {product.divisi}
                    </span>
                  )}
                </div>
              )}

              {notesList.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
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

              <p className="text-sm text-[#3E5244] leading-relaxed">
                {product.web_description ||
                  "Produk kopi pilihan Tanabrew Roastery. Disangrai segar dan siap dikirim ke seluruh Indonesia."}
              </p>
            </div>

            <div className="space-y-4 border-t border-[#00381E]/10 pt-4">
              {isCoffee && (
                <div>
                  <label
                    htmlFor={`modal-grind-${product.id}`}
                    className="block text-[11px] font-bold uppercase tracking-wide text-[#00512C] mb-1"
                  >
                    Permintaan Gilingan (Khusus Kopi Biji)
                  </label>
                  <select
                    id={`modal-grind-${product.id}`}
                    value={grind}
                    onChange={(e) => setGrind(e.target.value)}
                    disabled={outOfStock}
                    className="w-full min-h-[42px] rounded-lg border border-[#00381E]/25 bg-[#F4F7F3] px-3 text-xs font-semibold text-[#111A14] focus:outline-none focus:ring-2 focus:ring-[#00381E]/30 disabled:opacity-50"
                  >
                    {GRIND_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="flex items-baseline justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-[#3E5244]">
                  Harga Satuan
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
                  onClick={() => {
                    onAddToCart(product, qty, isCoffee ? grind : "");
                    onClose();
                  }}
                  className="flex-1 min-h-[44px] rounded-lg bg-[#00381E] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#00512C] transition-colors disabled:bg-[#DCEADF] disabled:text-[#3E5244] disabled:cursor-not-allowed"
                >
                  {outOfStock ? "Stok Habis" : "Tambah ke Pesanan"}
                </button>
              </div>
            </div>
          </div>
        </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
