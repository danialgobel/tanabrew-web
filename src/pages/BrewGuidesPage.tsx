import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { RevealText } from "@/components/RevealText";
import {
  ScrollSlideMiniCards,
  pickShowcaseProduct,
} from "@/components/ScrollSlideMiniCards";
import type { PublicProduct } from "@/lib/storeApi";
import { useLanguage } from "@/lib/i18n";

const RECIPES = [
  {
    title: "V60 / Pour Over",
    tag: "FILTER",
    tagStyle: "bg-[#f0e6d3] text-[#7a5c38]",
    ratio: "15g kopi : 225ml air (1:15)",
    temp: "91°C - 93°C",
    grind: "Gilingan Sedang (Medium)",
    steps: [
      "Bilas kertas filter dengan air panas dan buang air bilasan.",
      "Tuang 45ml air untuk blooming selama 35 detik.",
      "Tuang sisa air secara bertahap (90ml lalu 90ml) dengan gerakan melingkar.",
      "Total waktu seduh ideal 2 menit 15 detik hingga 2 menit 45 detik.",
    ],
  },
  {
    title: "Espresso / Base Kopi Susu",
    tag: "ESPRESSO",
    tagStyle: "bg-[#111A14] text-[#D98A2B]",
    ratio: "18g kopi : 36g hasil shot (1:2)",
    temp: "92°C - 94°C",
    grind: "Gilingan Halus (Fine)",
    steps: [
      "Gunakan 18g kopi gilingan halus dan ratakan sebelum tamping.",
      "Ekstraksi selama 26 - 30 detik hingga menghasilkan 36g espresso.",
      "Untuk es kopi susu: padukan 1 shot dengan 110ml susu dan es secukupnya.",
    ],
  },
  {
    title: "French Press / Tubruk Rapi",
    tag: "MANUAL",
    tagStyle: "bg-[#DCEADF] text-[#00381E]",
    ratio: "15g kopi : 240ml air (1:16)",
    temp: "93°C - 95°C",
    grind: "Gilingan Kasar (Coarse)",
    steps: [
      "Masukkan kopi gilingan kasar dan tuang seluruh air panas perlahan.",
      "Diamkan 4 menit tanpa diaduk berlebih, lalu tekan plunger perlahan.",
      "Tuang langsung ke cangkir agar ekstraksi tidak berlanjut.",
    ],
  },
];

export function BrewGuidesPage({ products = [] }: { products?: PublicProduct[] }) {
  const { t } = useLanguage();
  const filterPick = pickShowcaseProduct(products, "filter");
  const espressoPick = pickShowcaseProduct(products, "espresso", filterPick?.id);
  return (
    <section className="bg-[#F4F7F3] text-[#111A14] py-8 sm:py-12">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-8">
        <RevealText className="space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#00512C]">
            {t("Panduan Seduh Tanabrew", "Tanabrew Brew Guides")}
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-normal tracking-tight leading-[1.15] text-[#00381E]">
            {t("Resep dasar untuk hasil konsisten", "Base recipes for consistent extraction")}
          </h1>
          <p className="text-sm sm:text-base text-[#3E5244] max-w-2xl">
            {t(
              "Gunakan takaran di bawah sebagai titik awal, lalu sesuaikan sedikit kehalusan gilingan mengikuti selera manis atau keasaman yang Anda suka.",
              "Use these ratios as a starting point, then fine-tune grind size to match your preferred sweetness or clarity."
            )}
          </p>
        </RevealText>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {RECIPES.map((recipe, idx) => (
            <RevealText
              key={recipe.title}
              delay={idx * 0.12}
              className="rounded-2xl border border-[#00381E]/15 bg-white p-5 space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <span className={`inline-block rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${recipe.tagStyle}`}>
                  {recipe.tag}
                </span>
                <h2 className="font-display text-2xl font-normal text-[#111A14]">
                  {recipe.title}
                </h2>
                <div className="rounded-xl bg-[#F4F7F3] p-3 space-y-1 text-xs text-[#3E5244]">
                  <p><strong>Rasio:</strong> {recipe.ratio}</p>
                  <p><strong>Suhu:</strong> {recipe.temp}</p>
                  <p><strong>Gilingan:</strong> {recipe.grind}</p>
                </div>
                <ol className="space-y-1.5 text-xs text-[#3E5244] list-decimal pl-4 leading-relaxed">
                  {recipe.steps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </div>
            </RevealText>
          ))}
        </div>

        <ScrollSlideMiniCards
          items={[
            {
              key: "brew-filter",
              badge: "Filter",
              title: t("Koleksi Kopi Filter", "Filter Coffee Beans"),
              subtitle: filterPick?.nama_barang || t("Cocok untuk V60 & pour over", "Ideal for V60 & pour over"),
              imageUrl: filterPick?.image_url,
              to: "/katalog?brew=filter",
            },
            {
              key: "brew-espresso",
              badge: "Espresso",
              title: t("Koleksi Kopi Espresso", "Espresso Coffee Beans"),
              subtitle: espressoPick?.nama_barang || t("Cocok untuk shot & kopi susu", "Ideal for espresso & milk"),
              imageUrl: espressoPick?.image_url,
              to: "/katalog?brew=espresso",
            },
          ]}
        />

        <div className="pt-2">
          <Link
            to="/katalog"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#00381E] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#00512C] transition-colors"
          >
            <span>Pilih Biji Kopi di Katalog</span>
            <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </section>
  );
}
