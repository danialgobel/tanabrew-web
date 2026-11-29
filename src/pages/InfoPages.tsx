import { RevealText } from "@/components/RevealText";
import { useLanguage } from "@/lib/i18n";

export function FaqPage() {
  const { t } = useLanguage();
  const items = [
    {
      q: "Bagaimana cara memesan biji kopi atau produk lainnya?",
      a: "Pilih produk dan ukuran kemasan yang diinginkan, masukkan ke Daftar Pesanan, isi data penerima, lalu klik Pesan via WhatsApp. Tim kami akan langsung mengonfirmasi ketersediaan dan pengiriman.",
    },
    {
      q: "Apakah bisa request gilingan sesuai alat seduh di rumah?",
      a: "Bisa. Untuk kategori kopi biji, Anda dapat memilih Biji Utuh (Whole Beans), Gilingan Kasar, Sedang, atau Halus di halaman detail produk.",
    },
    {
      q: "Dari mana pengiriman dilakukan?",
      a: "Pengiriman dilayani dari gudang operasional kami di Yogyakarta (untuk Jawa & nasional) serta Lombok (untuk area Nusa Tenggara).",
    },
    {
      q: "Apakah tersedia harga khusus untuk kafe / B2B?",
      a: "Ya, silakan kunjungi halaman Wholesale atau chat admin WhatsApp kami untuk mendapatkan penawaran khusus mitra kafe dan restoran.",
    },
  ];

  return (
    <section className="bg-[#F4F7F3] text-[#111A14] py-8 sm:py-12">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 space-y-6">
        <RevealText>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#00512C]">{t("Bantuan", "Help")}</p>
          <h1 className="font-display text-3xl sm:text-5xl font-normal leading-[1.15] text-[#00381E]">
            {t("Tanya Jawab", "Frequently Asked Questions")}
          </h1>
        </RevealText>

        <div className="space-y-3">
          {items.map((item) => (
            <div key={item.q} className="rounded-2xl border border-[#00381E]/15 bg-white p-5 space-y-1.5">
              <h2 className="font-display text-lg font-normal text-[#00381E]">{item.q}</h2>
              <p className="text-sm text-[#3E5244] leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function PrivacyPage() {
  const { t } = useLanguage();
  return (
    <section className="bg-[#F4F7F3] text-[#111A14] py-8 sm:py-12">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 space-y-5 text-sm text-[#3E5244] leading-relaxed">
        <RevealText>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#00512C]">{t("Informasi Legal", "Legal Information")}</p>
          <h1 className="font-display text-3xl sm:text-5xl font-normal leading-[1.15] text-[#00381E]">
            {t("Kebijakan Privasi", "Privacy Policy")}
          </h1>
        </RevealText>
        <p>
          Tanabrew Roastery hanya mengumpulkan informasi yang Anda masukkan secara sadar pada formulir pemesanan (nama, nomor WhatsApp, alamat pengiriman, dan catatan pesanan) untuk memproses konfirmasi dan pengiriman pesanan Anda.
        </p>
        <p>
          Website ini menggunakan penyimpanan browser (localStorage) semata-mata untuk menjaga isi keranjang belanja dan preferensi pemberitahuan cookie Anda agar tidak muncul berulang kali. Kami tidak menjual atau membagikan data pribadi Anda kepada pihak ketiga di luar keperluan pengiriman.
        </p>
      </div>
    </section>
  );
}

export function ReturnPolicyPage() {
  const { t } = useLanguage();
  return (
    <section className="bg-[#F4F7F3] text-[#111A14] py-8 sm:py-12">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 space-y-5 text-sm text-[#3E5244] leading-relaxed">
        <RevealText>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#00512C]">{t("Garansi Layanan", "Service Guarantee")}</p>
          <h1 className="font-display text-3xl sm:text-5xl font-normal leading-[1.15] text-[#00381E]">
            {t("Kebijakan Retur & Penggantian", "Return & Replacement Policy")}
          </h1>
        </RevealText>
        <p>
          Jika produk yang Anda terima tidak sesuai dengan pesanan, kemasan rusak saat pengiriman, atau terdapat kekeliruan permintaan gilingan, silakan hubungi admin WhatsApp kami maksimal 2x24 jam setelah paket diterima dengan menyertakan foto atau video unboxing.
        </p>
        <p>
          Tim kami akan meninjau kendala tersebut dan memproses penggantian produk maupun solusi terbaik tanpa biaya tambahan apabila kesalahan berasal dari pihak pengemasan kami.
        </p>
      </div>
    </section>
  );
}
