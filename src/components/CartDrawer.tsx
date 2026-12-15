import { useEffect, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, Plus, Minus, Trash2, MessageCircle, CheckCircle2, ShoppingBag } from "lucide-react";
import {
  buildWhatsAppOrderUrl,
  formatRupiah,
  getGrindLabel,
  submitWebOrder,
  type CartItem,
} from "@/lib/storeApi";
import { useLanguage } from "@/lib/i18n";

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (productId: string, variantLabel: string, grind: string, nextQty: number) => void;
  onRemoveItem: (productId: string, variantLabel: string, grind: string) => void;
  onClearCart: () => void;
}

const PROFILE_STORAGE_KEY = "tanabrew_checkout_profile_v1";

function loadSavedProfile() {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, string>) : null;
  } catch {
    return null;
  }
}

export function CartDrawer({
  open,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const { t } = useLanguage();
  const savedProfile = loadSavedProfile();
  const [customerName, setCustomerName] = useState(() => savedProfile?.name || "");
  const [customerPhone, setCustomerPhone] = useState(() => savedProfile?.phone || "");
  const [customerAddress, setCustomerAddress] = useState(() => savedProfile?.address || "");
  const [deliveryMethod, setDeliveryMethod] = useState<"delivery" | "pickup">(() =>
    savedProfile?.deliveryMethod === "pickup" ? "pickup" : "delivery"
  );
  const [pickupHub, setPickupHub] = useState<"Yogyakarta" | "Lombok">(() =>
    savedProfile?.pickupHub === "Lombok" ? "Lombok" : "Yogyakarta"
  );
  const [notes, setNotes] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [completedOrder, setCompletedOrder] = useState<{
    orderCode?: string;
    waUrl: string;
  } | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        PROFILE_STORAGE_KEY,
        JSON.stringify({
          name: customerName,
          phone: customerPhone,
          address: customerAddress,
          deliveryMethod,
          pickupHub,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [customerName, customerPhone, customerAddress, deliveryMethod, pickupHub]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  const totalEstimated = items.reduce(
    (sum, item) => sum + item.unitPrice * item.jumlah,
    0
  );

  const handleClose = () => {
    setCompletedOrder(null);
    setFormError("");
    onClose();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError("");

    const cleanName = customerName.trim();
    const cleanPhone = customerPhone.trim();
    const phoneDigits = cleanPhone.replace(/\D/g, "");

    if (items.length === 0) {
      setFormError(t("Tambahkan minimal satu produk sebelum mengirim pesanan.", "Add at least one product before submitting your order."));
      return;
    }
    if (!cleanName || !cleanPhone) {
      setFormError(t("Nama dan nomor WhatsApp aktif wajib diisi.", "Name and active WhatsApp number are required."));
      return;
    }
    if (phoneDigits.length < 9 || phoneDigits.length > 15) {
      setFormError(t("Format nomor WhatsApp tidak valid (contoh: 081234567890).", "Invalid WhatsApp number format (e.g. 081234567890)."));
      return;
    }

    const finalAddress =
      deliveryMethod === "pickup"
        ? `[Ambil di Roastery - ${pickupHub}]`
        : customerAddress.trim();

    setSubmitting(true);
    const orderPayload = {
      customer_name: cleanName,
      customer_phone: cleanPhone,
      customer_address: finalAddress,
      notes: notes.trim(),
      company_website: honeypot,
      items: items.map((item) => ({
        product_id: item.product.id,
        nama_barang: item.product.nama_barang,
        variant_label: item.variantLabel || "",
        grind: item.grind,
        harga: item.unitPrice,
        jumlah: item.jumlah,
        subtotal: item.unitPrice * item.jumlah,
      })),
      total_estimated: totalEstimated,
    };

    const result = await submitWebOrder(orderPayload);
    const waUrl = buildWhatsAppOrderUrl(orderPayload, result.orderCode);

    setSubmitting(false);
    setCompletedOrder({
      orderCode: result.orderCode,
      waUrl,
    });
    onClearCart();
    window.open(waUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="cart-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45 }}
          className="fixed inset-0 z-50 flex justify-end bg-[#111A14]/75"
          role="dialog"
          aria-modal="true"
          aria-label="Keranjang Pesanan Tanabrew"
          onClick={handleClose}
        >
          <motion.div
            key="cart-panel"
            initial={{ x: "100%" }}
            animate={{ x: "0%" }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.68, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex h-full w-full max-w-md flex-col bg-[#F4F7F3] text-[#111A14] shadow-2xl will-change-transform"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#00381E]/15 bg-[#00381E] px-5 py-4 text-white">
              <div>
                <h2 className="font-display text-xl font-normal tracking-wide">
                  {t("Daftar Pesanan", "Your Order")}
                </h2>
                <p className="text-xs text-[#DCEADF]">
                  {t("Konfirmasi pesanan langsung ke WhatsApp Tanabrew", "Confirm your order directly via WhatsApp")}
                </p>
              </div>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Tutup daftar pesanan"
                className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/25 text-white hover:bg-white/10 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {completedOrder ? (
                <div className="rounded-2xl border border-[#00512C]/25 bg-white p-6 text-center space-y-4">
                  <CheckCircle2 size={36} className="mx-auto text-[#00512C]" />
                  <div className="space-y-1">
                    <h3 className="font-display text-2xl font-normal text-[#00381E]">
                      Pesanan Siap Dikirim
                    </h3>
                    {completedOrder.orderCode && (
                      <p className="text-xs font-semibold text-[#00512C]">
                        Kode Referensi: {completedOrder.orderCode}
                      </p>
                    )}
                    <p className="text-sm text-[#3E5244]">
                      Pesanan sudah diteruskan ke tim Tanabrew. Jika jendela WhatsApp tidak terbuka otomatis, klik tombol di bawah.
                    </p>
                  </div>
                  <a
                    href={completedOrder.waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#00512C] px-4 py-3 text-sm font-bold text-white hover:bg-[#00381E] transition-colors"
                  >
                    <MessageCircle size={18} />
                    Buka WhatsApp Sekarang
                  </a>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="inline-flex min-h-[44px] w-full items-center justify-center rounded-lg border border-[#00381E]/20 bg-[#F4F7F3] px-4 py-2.5 text-sm font-semibold text-[#111A14] hover:bg-[#DCEADF] transition-colors"
                  >
                    Kembali ke Katalog
                  </button>
                </div>
              ) : items.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#00381E]/25 bg-white p-8 text-center space-y-3">
                  <ShoppingBag size={32} className="mx-auto text-[#00512C]/60" />
                  <h3 className="text-base font-bold text-[#111A14]">
                    Belum ada kopi yang dipilih
                  </h3>
                  <p className="text-sm text-[#3E5244]">
                    Pilih biji kopi atau produk di katalog terlebih dahulu untuk membuat pesanan WhatsApp.
                  </p>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#00381E] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#00512C] transition-colors"
                  >
                    Pilih Produk
                  </button>
                </div>
              ) : (
                <>
                  <ul className="space-y-3">
                    {items.map(({ product, jumlah, grind, variantLabel = "", unitPrice }) => {
                      const maxStock = product.total_stok > 0 ? product.total_stok : 99;
                      const metaLabel = [variantLabel, getGrindLabel(grind)].filter(Boolean).join(" · ");
                      return (
                        <li
                          key={`${product.id}-${variantLabel}-${grind}`}
                          className="rounded-2xl border border-[#00381E]/15 bg-white p-3.5 flex items-start justify-between gap-3"
                        >
                          <div className="min-w-0 flex-1 space-y-1">
                            <p className="text-sm font-bold text-[#111A14] leading-snug">
                              {product.nama_barang}
                            </p>
                            {metaLabel && (
                              <p className="text-[11px] font-medium text-[#3E5244]">
                                {metaLabel}
                              </p>
                            )}
                            <p className="text-xs font-semibold text-[#00512C]">
                              {formatRupiah(unitPrice)} / unit
                            </p>
                            <p className="text-xs text-[#3E5244]">
                              Subtotal: {formatRupiah(unitPrice * jumlah)}
                            </p>
                          </div>

                          <div className="flex flex-col items-end gap-2">
                            <div className="inline-flex items-center rounded-lg border border-[#00381E]/20 bg-[#F4F7F3]">
                              <button
                                type="button"
                                aria-label={`Kurangi jumlah ${product.nama_barang}`}
                                onClick={() => onUpdateQty(product.id, variantLabel, grind, jumlah - 1)}
                                className="inline-flex h-10 w-10 items-center justify-center text-[#111A14] hover:bg-[#DCEADF] rounded-l-lg"
                              >
                                <Minus size={14} />
                              </button>
                              <span className="min-w-[1.75rem] text-center text-sm font-bold">
                                {jumlah}
                              </span>
                              <button
                                type="button"
                                aria-label={`Tambah jumlah ${product.nama_barang}`}
                                disabled={jumlah >= maxStock}
                                onClick={() => onUpdateQty(product.id, variantLabel, grind, jumlah + 1)}
                                className="inline-flex h-10 w-10 items-center justify-center text-[#111A14] hover:bg-[#DCEADF] rounded-r-lg disabled:opacity-40"
                              >
                                <Plus size={14} />
                              </button>
                            </div>

                            <button
                              type="button"
                              onClick={() => onRemoveItem(product.id, variantLabel, grind)}
                              aria-label={`Hapus ${product.nama_barang}`}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 hover:underline py-1"
                            >
                              <Trash2 size={13} /> Hapus
                            </button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>

                  <form id="wa-order-form" onSubmit={handleSubmit} className="space-y-3 border-t border-[#00381E]/15 pt-4">
                    <input
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      aria-hidden="true"
                      value={honeypot}
                      onChange={(e) => setHoneypot(e.target.value)}
                      className="hidden"
                    />
                    <h3 className="text-sm font-bold uppercase tracking-wide text-[#00381E]">
                      Data Pemesan
                    </h3>

                    {formError && (
                      <div
                        role="alert"
                        className="rounded-xl border border-red-700/30 bg-red-50 px-3 py-2.5 text-xs font-semibold text-red-800"
                      >
                        {formError}
                      </div>
                    )}

                    <div>
                      <label htmlFor="order-name" className="block text-xs font-semibold text-[#111A14] mb-1">
                        Nama Lengkap
                      </label>
                      <input
                        id="order-name"
                        type="text"
                        required
                        placeholder="Nama Anda"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        className="w-full min-h-[42px] rounded-xl border border-[#00381E]/25 bg-white px-3 py-2 text-sm text-[#111A14] placeholder:text-[#3E5244]/70"
                      />
                    </div>

                    <div>
                      <label htmlFor="order-phone" className="block text-xs font-semibold text-[#111A14] mb-1">
                        Nomor WhatsApp Aktif
                      </label>
                      <input
                        id="order-phone"
                        type="tel"
                        required
                        placeholder="08xxxxxxxxxx"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        className="w-full min-h-[42px] rounded-xl border border-[#00381E]/25 bg-white px-3 py-2 text-sm text-[#111A14] placeholder:text-[#3E5244]/70"
                      />
                    </div>

                    <div>
                      <span className="block text-xs font-semibold text-[#111A14] mb-1.5">
                        {t("Metode Penerimaan", "Delivery Method")}
                      </span>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setDeliveryMethod("delivery")}
                          className={`min-h-[40px] rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                            deliveryMethod === "delivery"
                              ? "border-[#00381E] bg-[#00381E] text-white"
                              : "border-[#00381E]/25 bg-white text-[#111A14] hover:bg-[#DCEADF]/40"
                          }`}
                        >
                          {t("Kirim ke Alamat", "Deliver to Address")}
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeliveryMethod("pickup")}
                          className={`min-h-[40px] rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                            deliveryMethod === "pickup"
                              ? "border-[#00381E] bg-[#00381E] text-white"
                              : "border-[#00381E]/25 bg-white text-[#111A14] hover:bg-[#DCEADF]/40"
                          }`}
                        >
                          {t("Ambil di Roastery", "Self Pickup")}
                        </button>
                      </div>
                    </div>

                    {deliveryMethod === "pickup" ? (
                      <div>
                        <span className="block text-xs font-semibold text-[#111A14] mb-1.5">
                          {t("Pilih Lokasi Pengambilan", "Select Pickup Hub")}
                        </span>
                        <div className="grid grid-cols-2 gap-2">
                          {(["Yogyakarta", "Lombok"] as const).map((hub) => (
                            <button
                              key={hub}
                              type="button"
                              onClick={() => setPickupHub(hub)}
                              className={`min-h-[38px] rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                                pickupHub === hub
                                  ? "border-[#00512C] bg-[#DCEADF] text-[#00381E]"
                                  : "border-[#00381E]/20 bg-white text-[#3E5244]"
                              }`}
                            >
                              {hub}
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div>
                        <label htmlFor="order-address" className="block text-xs font-semibold text-[#111A14] mb-1">
                          {t("Alamat Pengiriman (opsional)", "Shipping Address (optional)")}
                        </label>
                        <input
                          id="order-address"
                          type="text"
                          placeholder={t("Kota, kecamatan, atau alamat lengkap", "City, district, or full address")}
                          value={customerAddress}
                          onChange={(e) => setCustomerAddress(e.target.value)}
                          className="w-full min-h-[42px] rounded-xl border border-[#00381E]/25 bg-white px-3 py-2 text-sm text-[#111A14] placeholder:text-[#3E5244]/70"
                        />
                      </div>
                    )}

                    <div>
                      <label htmlFor="order-notes" className="block text-xs font-semibold text-[#111A14] mb-1">
                        Catatan Pesanan (opsional)
                      </label>
                      <textarea
                        id="order-notes"
                        rows={2}
                        placeholder="Contoh: Kirim dari hub Yogyakarta / request gilingan"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        className="w-full rounded-xl border border-[#00381E]/25 bg-white px-3 py-2 text-sm text-[#111A14] placeholder:text-[#3E5244]/70 resize-none"
                      />
                    </div>
                  </form>
                </>
              )}
            </div>

            {!completedOrder && items.length > 0 && (
              <div className="border-t border-[#00381E]/15 bg-white p-5 space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-[#3E5244]">{t("Estimasi Total", "Estimated Total")}</span>
                  <span className="font-display text-2xl font-normal text-[#00381E]">
                    {formatRupiah(totalEstimated)}
                  </span>
                </div>
                <p className="text-[11px] leading-relaxed text-[#3E5244]">
                  {t(
                    "Harga belum termasuk ongkir. Admin akan mengonfirmasi ongkir dan rincian pembayaran lewat WhatsApp.",
                    "Price excludes shipping. Our admin will confirm shipping cost and payment details via WhatsApp."
                  )}
                </p>
                <button
                  type="submit"
                  form="wa-order-form"
                  disabled={submitting}
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#D98A2B] px-5 py-3 text-sm font-bold text-[#111A14] hover:brightness-95 transition-all disabled:opacity-50"
                >
                  <MessageCircle size={18} />
                  {submitting
                    ? t("Mengirim Notifikasi Pesanan...", "Sending Order Notification...")
                    : t("Pesan via WhatsApp", "Order via WhatsApp")}
                </button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
