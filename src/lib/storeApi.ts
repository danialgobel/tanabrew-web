export interface ProductVariant {
  label: string;
  price: number;
}

export interface PublicProduct {
  id: string;
  nama_barang: string;
  kategori: string;
  divisi: string;
  total_stok: number;
  harga: number;
  image_url: string;
  web_description: string;
  web_weight?: string;
  web_variants?: ProductVariant[];
  origin_region?: string;
  roast_profile?: string;
  coffee_process?: string;
  varietal?: string;
  altitude?: string;
  tasting_notes?: string;
  roaster_notes?: string;
  brew_type?: "filter" | "espresso" | "both" | "";
}

export const GRIND_OPTIONS = [
  { value: "biji-utuh", label: "Biji Utuh (Whole Beans)", shortLabel: "whole beans" },
  { value: "kasar", label: "Gilingan Kasar (French Press)", shortLabel: "giling kasar" },
  { value: "sedang", label: "Gilingan Sedang (V60 / Pour Over)", shortLabel: "giling sedang" },
  { value: "halus", label: "Gilingan Halus (Espresso)", shortLabel: "giling halus" },
] as const;

export function getGrindLabel(value?: string): string {
  if (!value) return "";
  const found = GRIND_OPTIONS.find((opt) => opt.value === value);
  return found ? found.shortLabel : "";
}

/** Only coffee bean categories support grind requests. */
export function isCoffeeBeanProduct(product: Pick<PublicProduct, "kategori" | "nama_barang">): boolean {
  const cat = (product.kategori || "").toLowerCase();
  return cat.includes("kopi") || cat.includes("bean");
}

/** Classify product into espresso / filter / other for Flo-style collections. */
export function inferBrewCategory(product: PublicProduct): "espresso" | "filter" | "other" {
  if (!isCoffeeBeanProduct(product)) return "other";
  if (product.brew_type === "espresso") return "espresso";
  if (product.brew_type === "filter") return "filter";

  const name = product.nama_barang.toLowerCase();
  if (name.includes("espresso") || name.includes("blend") || name.includes("robusta")) {
    return "espresso";
  }
  return "filter";
}

export function getProductStartingPrice(product: PublicProduct): number {
  const variants = product.web_variants || [];
  if (variants.length > 0) {
    const prices = variants.map((v) => v.price).filter((p) => p > 0);
    if (prices.length > 0) return Math.min(...prices);
  }
  return product.harga;
}

export function getProductWeightSummary(product: PublicProduct): string {
  const variants = product.web_variants || [];
  if (variants.length > 1) {
    return `${variants[0].label} - ${variants[variants.length - 1].label}`;
  }
  if (variants.length === 1) return variants[0].label;
  return product.web_weight?.trim() || "";
}

export interface CartItem {
  product: PublicProduct;
  jumlah: number;
  grind: string;
  variantLabel?: string;
  unitPrice: number;
}

export interface OrderSubmissionPayload {
  customer_name: string;
  customer_phone: string;
  customer_address: string;
  notes: string;
  company_website?: string;
  items: {
    product_id: string;
    nama_barang: string;
    variant_label?: string;
    grind?: string;
    harga: number;
    jumlah: number;
    subtotal: number;
  }[];
  total_estimated: number;
}

export interface OrderSubmissionResult {
  success: boolean;
  orderCode?: string;
  fallbackOnly?: boolean;
}

const DEFAULT_API_BASE = "https://tanabrew-stok-and-invoice.vercel.app";

export const WHATSAPP_NUMBER = "628813728621";
export const LOMBOK_WHATSAPP_NUMBER = "6281916589444";
export const SHOPEE_STORE_URL = "https://id.shp.ee/qYbNbEvQ";
export const PRICELIST_URL = "https://tanabrew-stok-and-invoice.vercel.app/pricelist";

export const getApiEndpoint = () => {
  const configured = import.meta.env.VITE_TANABREW_API_URL?.trim();
  if (configured) {
    return `${configured.replace(/\/$/, "")}/api/public-store`;
  }
  if (import.meta.env.DEV) {
    return "/api/public-store";
  }
  return `${DEFAULT_API_BASE}/api/public-store`;
};

export const getVisitorEndpoint = () => {
  const configured = import.meta.env.VITE_TANABREW_API_URL?.trim();
  if (configured) {
    return `${configured.replace(/\/$/, "")}/api/visitor-event`;
  }
  if (import.meta.env.DEV) {
    return "/api/visitor-event";
  }
  return `${DEFAULT_API_BASE}/api/visitor-event`;
};

export function trackWebsiteVisit(): void {
  if (typeof window === "undefined") return;
  if (navigator.webdriver) return;
  try {
    if (sessionStorage.getItem("tanabrew_visit_pinged")) return;
    sessionStorage.setItem("tanabrew_visit_pinged", "1");
    void fetch(getVisitorEndpoint(), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ event: "VISIT_WEB" }),
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Ignore storage/network errors
  }
}

export const formatRupiah = (value: number) =>
  `Rp ${Math.max(0, Number(value) || 0).toLocaleString("id-ID")}`;

/**
 * Injects Cloudinary responsive sizing & auto quality/format without altering non-Cloudinary URLs.
 */
export function getOptimizedImageUrl(
  url: string,
  options: { width: number; cropFill?: boolean; quality?: "good" | "best" }
): string {
  const clean = (url || "").trim();
  if (!clean) return "";

  const marker = "/image/upload/";
  const idx = clean.indexOf(marker);
  if (!clean.includes("res.cloudinary.com") || idx === -1) {
    return clean;
  }

  const prefix = clean.slice(0, idx + marker.length);
  const rest = clean.slice(idx + marker.length);
  // Skip if URL already contains explicit transformation segments before version/public_id
  if (/^[a-z]_[^/]+\//i.test(rest)) {
    return clean;
  }

  const quality = options.quality === "best" ? "q_auto:best" : "q_auto:good";
  const transform = options.cropFill
    ? `c_fill,g_auto,w_${options.width},h_${options.width},f_auto,${quality}`
    : `w_${options.width},f_auto,${quality}`;

  return `${prefix}${transform}/${rest}`;
}

export async function fetchPublicProducts(): Promise<PublicProduct[]> {
  const res = await fetch(getApiEndpoint(), {
    method: "GET",
    headers: { Accept: "application/json" },
  });

  if (!res.ok) {
    throw new Error(`Server katalog merespons status ${res.status}.`);
  }

  const contentType = res.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    throw new Error(
      "Endpoint katalog (/api/public-store) belum aktif di server utama Tanabrew."
    );
  }

  const data = (await res.json()) as {
    success?: boolean;
    products?: PublicProduct[];
    error?: string;
  };

  if (!data.success || !Array.isArray(data.products)) {
    throw new Error(data.error || "Format katalog produk tidak valid.");
  }

  return data.products;
}

export async function submitWebOrder(
  payload: OrderSubmissionPayload
): Promise<OrderSubmissionResult> {
  try {
    const res = await fetch(getApiEndpoint(), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      return { success: false, fallbackOnly: true };
    }

    const data = (await res.json()) as {
      success?: boolean;
      orderCode?: string;
    };

    return {
      success: Boolean(data.success),
      orderCode: data.orderCode,
    };
  } catch {
    return { success: false, fallbackOnly: true };
  }
}

export function buildWhatsAppOrderUrl(
  payload: OrderSubmissionPayload,
  orderCode?: string
): string {
  const lines = [
    "Halo Tanabrew Roastery, saya ingin memesan produk berikut:",
    orderCode ? `Kode Order: ${orderCode}` : "",
    "",
    ...payload.items.map((item, idx) => {
      const meta = [item.variant_label, getGrindLabel(item.grind)]
        .filter(Boolean)
        .join(" - ");
      const metaText = meta ? ` [${meta}]` : "";
      return `${idx + 1}. ${item.nama_barang}${metaText} x${item.jumlah} (${formatRupiah(item.subtotal)})`;
    }),
    "",
    `Estimasi Total: ${formatRupiah(payload.total_estimated)}`,
    `Nama: ${payload.customer_name}`,
    `No. WhatsApp: ${payload.customer_phone}`,
    payload.customer_address ? `Alamat: ${payload.customer_address}` : "",
    payload.notes ? `Catatan: ${payload.notes}` : "",
  ].filter((line, index, arr) => {
    if (line !== "") return true;
    return index > 0 && arr[index - 1] !== "";
  });

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
}
