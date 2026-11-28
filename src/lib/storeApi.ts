export interface PublicProduct {
  id: string;
  nama_barang: string;
  kategori: string;
  divisi: string;
  total_stok: number;
  harga: number;
  image_url: string;
  web_description: string;
  origin_region?: string;
  roast_profile?: string;
  tasting_notes?: string;
  brew_type?: "filter" | "espresso" | "both" | "";
}

export const GRIND_OPTIONS = [
  { value: "biji-utuh", label: "Biji Utuh (Whole Bean)", shortLabel: "Biji Utuh" },
  { value: "kasar", label: "Gilingan Kasar (French Press)", shortLabel: "Gilingan Kasar" },
  { value: "sedang", label: "Gilingan Sedang (V60 / Pour Over)", shortLabel: "Gilingan Sedang" },
  { value: "halus", label: "Gilingan Halus (Espresso)", shortLabel: "Gilingan Halus" },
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

export interface CartItem {
  product: PublicProduct;
  jumlah: number;
  grind: string;
}

export interface OrderSubmissionPayload {
  customer_name: string;
  customer_phone: string;
  customer_address: string;
  notes: string;
  items: {
    product_id: string;
    nama_barang: string;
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
export const SHOPEE_STORE_URL = "https://id.shp.ee/qYbNbEvQ";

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

export const formatRupiah = (value: number) =>
  `Rp ${Math.max(0, Number(value) || 0).toLocaleString("id-ID")}`;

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
      const grindText = item.grind ? ` [${getGrindLabel(item.grind)}]` : "";
      return `${idx + 1}. ${item.nama_barang}${grindText} x${item.jumlah} (${formatRupiah(item.subtotal)})`;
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
