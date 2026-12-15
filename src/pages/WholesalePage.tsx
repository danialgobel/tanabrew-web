import { useState, type FormEvent } from "react";
import { MessageCircle, Check } from "lucide-react";
import {
  LOMBOK_WHATSAPP_NUMBER,
  WHATSAPP_NUMBER,
  type PublicProduct,
} from "@/lib/storeApi";
import { RevealText } from "@/components/RevealText";
import {
  ScrollSlideMiniCards,
  pickShowcaseProduct,
} from "@/components/ScrollSlideMiniCards";
import { useLanguage } from "@/lib/i18n";

export function WholesalePage({ products = [] }: { products?: PublicProduct[] }) {
  const { t } = useLanguage();
  const beansPick = pickShowcaseProduct(products, "espresso");
  const pantryPick = pickShowcaseProduct(products, "other", beansPick?.id);
  const [businessName, setBusinessName] = useState("");
  const [city, setCity] = useState("Yogyakarta / Jawa");
  const [monthlyNeed, setMonthlyNeed] = useState("10 - 30 kg / bulan");
  const [notes, setNotes] = useState("");

  const handleConsult = (e: FormEvent) => {
    e.preventDefault();
    const targetWa = city.includes("Lombok") ? LOMBOK_WHATSAPP_NUMBER : WHATSAPP_NUMBER;
    const msg = [
      "Halo Tanabrew Roastery, saya ingin konsultasi suplai B2B / Wholesale:",
      `Nama Usaha / Kafe: ${businessName || "-"}`,
      `Area: ${city}`,
      `Estimasi Kebutuhan: ${monthlyNeed}`,
      notes ? `Catatan: ${notes}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    window.open(
      `https://wa.me/${targetWa}?text=${encodeURIComponent(msg)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <section className="bg-[#F4F7F3] text-[#111A14] py-8 sm:py-12">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 gap-8 md:grid-cols-12 md:items-start">
        <RevealText className="md:col-span-6 space-y-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#00512C]">
            {t("Suplai Kafe, Hotel & Kantor (B2B)", "Cafe, Hotel & Office Supply (B2B)")}
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-normal tracking-tight leading-[1.15] text-[#00381E]">
            {t("Mitra sangrai untuk bisnis kopi Anda", "Roasting partner for your coffee business")}
          </h1>
          <p className="text-sm sm:text-base text-[#3E5244] leading-relaxed">
            Kami membantu kedai kopi, restoran, dan kantor menjaga rasa minuman tetap konsisten dengan pasokan biji kopi segar dari Yogyakarta maupun Lombok.
          </p>
          <ul className="space-y-2 text-sm text-[#3E5244] pt-2">
            <li className="flex items-center gap-2">
              <Check size={16} className="text-[#00512C]" />
              <span>Harga khusus B2B untuk pembelian rutin atau kemasan 1kg</span>
            </li>
            <li className="flex items-center gap-2">
              <Check size={16} className="text-[#00512C]" />
              <span>Pilihan house blend espresso &amp; single origin filter</span>
            </li>
            <li className="flex items-center gap-2">
              <Check size={16} className="text-[#00512C]" />
              <span>Pengiriman cepat dari gudang Yogyakarta atau Lombok</span>
            </li>
          </ul>
        </RevealText>

        <form
          onSubmit={handleConsult}
          className="md:col-span-6 rounded-2xl border border-[#00381E]/15 bg-white p-6 space-y-4"
        >
          <h2 className="font-display text-2xl font-normal text-[#00381E]">
            Diskusi Kebutuhan B2B
          </h2>

          <div>
            <label htmlFor="b2b-name" className="block text-xs font-semibold mb-1">
              Nama Kafe / Usaha
            </label>
            <input
              id="b2b-name"
              type="text"
              required
              placeholder="Contoh: Kedai Kopi Senja"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              className="w-full min-h-[42px] rounded-xl border border-[#00381E]/25 px-3 text-sm"
            />
          </div>

          <div>
            <label htmlFor="b2b-city" className="block text-xs font-semibold mb-1">
              Wilayah Pengiriman
            </label>
            <select
              id="b2b-city"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full min-h-[42px] rounded-xl border border-[#00381E]/25 px-3 text-sm bg-white"
            >
              <option value="Yogyakarta / Jawa">Yogyakarta &amp; Pulau Jawa</option>
              <option value="Lombok / Nusa Tenggara">Lombok &amp; Nusa Tenggara</option>
              <option value="Luar Jawa / Nasional">Wilayah Lainnya</option>
            </select>
          </div>

          <div>
            <label htmlFor="b2b-need" className="block text-xs font-semibold mb-1">
              Perkiraan Kebutuhan Bulanan
            </label>
            <select
              id="b2b-need"
              value={monthlyNeed}
              onChange={(e) => setMonthlyNeed(e.target.value)}
              className="w-full min-h-[42px] rounded-xl border border-[#00381E]/25 px-3 text-sm bg-white"
            >
              <option value="5 - 10 kg / bulan">5 - 10 kg / bulan</option>
              <option value="10 - 30 kg / bulan">10 - 30 kg / bulan</option>
              <option value="> 30 kg / bulan">&gt; 30 kg / bulan</option>
            </select>
          </div>

          <div>
            <label htmlFor="b2b-notes" className="block text-xs font-semibold mb-1">
              Catatan Tambahan (opsional)
            </label>
            <textarea
              id="b2b-notes"
              rows={2}
              placeholder="Misal: Cari espresso blend untuk es kopi susu gula aren"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-xl border border-[#00381E]/25 p-3 text-sm resize-none"
            />
          </div>

          <button
            type="submit"
            className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#D98A2B] px-5 py-3 text-sm font-bold text-[#111A14] hover:brightness-95 transition-all"
          >
            <MessageCircle size={18} />
            Kirim &amp; Konsultasi via WhatsApp
          </button>
        </form>
      </div>

      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 mt-8">
        <ScrollSlideMiniCards
          items={[
            {
              key: "ws-beans",
              badge: "Roastery",
              title: t("Lihat Semua Biji Kopi", "Browse All Coffee Beans"),
              subtitle: beansPick?.nama_barang || t("House blend & single origin", "House blend & single origin"),
              imageUrl: beansPick?.image_url,
              to: "/katalog",
            },
            {
              key: "ws-pantry",
              badge: t("Bahan", "Pantry"),
              title: t("Sirup & Bahan Kedai", "Syrups & Cafe Essentials"),
              subtitle: pantryPick?.nama_barang || t("Sirup, bubuk minuman, & susu", "Syrups, beverage powders & milk"),
              imageUrl: pantryPick?.image_url,
              to: "/katalog?brew=other",
            },
          ]}
        />
      </div>
    </section>
  );
}
