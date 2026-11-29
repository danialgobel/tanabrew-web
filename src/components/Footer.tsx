import { Link } from "react-router-dom";
import { PRICELIST_URL, SHOPEE_STORE_URL, WHATSAPP_NUMBER, LOMBOK_WHATSAPP_NUMBER } from "@/lib/storeApi";
import { ElasticWaveDivider } from "@/components/ElasticWaveDivider";

export function Footer() {
  return (
    <footer className="bg-[#00381E] text-[#F4F7F3]">
      <ElasticWaveDivider fillColor="#F4F7F3" waveEdge="top" />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-12 md:items-start">
          {/* Brand & Roastery Address */}
          <div className="col-span-2 md:col-span-4 space-y-3.5">
            <Link to="/" className="inline-flex items-center rounded-xl bg-white px-3.5 py-2 shadow-sm">
              <img
                src="/logo-pricelist.png"
                alt="Logo Tanabrew Roastery"
                className="h-8 object-contain"
              />
            </Link>
            <p className="text-xs sm:text-sm text-[#DCEADF] leading-relaxed max-w-xs">
              Disangrai segar di Yogyakarta &amp; didistribusikan untuk kedai kopi maupun seduhan harian di seluruh Indonesia.
            </p>
            <div className="space-y-1 text-xs text-[#DCEADF]/90">
              <p>Yogyakarta &amp; Lombok · Senin - Sabtu, 09.00 - 17.00</p>
              <p>
                <a
                  href={`https://wa.me/${WHATSAPP_NUMBER}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline"
                >
                  WA Jogja: 0881-3728-621
                </a>
                {" · "}
                <a
                  href={`https://wa.me/${LOMBOK_WHATSAPP_NUMBER}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline"
                >
                  WA Lombok: 0819-1658-9444
                </a>
              </p>
            </div>
          </div>

          {/* Shop */}
          <div className="md:col-span-2 space-y-2">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#DCEADF]">
              Shop
            </h3>
            <ul className="space-y-1.5 text-xs sm:text-sm">
              <li><Link to="/katalog" className="hover:underline">Semua Produk</Link></li>
              <li><Link to="/katalog?brew=espresso" className="hover:underline">Espresso</Link></li>
              <li><Link to="/katalog?brew=filter" className="hover:underline">Filter</Link></li>
              <li><Link to="/katalog?brew=other" className="hover:underline">Sirup &amp; Bahan</Link></li>
            </ul>
          </div>

          {/* Layanan */}
          <div className="md:col-span-2 space-y-2">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#DCEADF]">
              Layanan
            </h3>
            <ul className="space-y-1.5 text-xs sm:text-sm">
              <li><Link to="/wholesale" className="hover:underline">Wholesale B2B</Link></li>
              <li>
                <a href={PRICELIST_URL} target="_blank" rel="noopener noreferrer" className="hover:underline">
                  Menu &amp; Price List
                </a>
              </li>
              <li>
                <a href={SHOPEE_STORE_URL} target="_blank" rel="noopener noreferrer" className="hover:underline">
                  Shopee Resmi
                </a>
              </li>
            </ul>
          </div>

          {/* Edukasi */}
          <div className="md:col-span-2 space-y-2">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#DCEADF]">
              Edukasi
            </h3>
            <ul className="space-y-1.5 text-xs sm:text-sm">
              <li><Link to="/panduan-seduh" className="hover:underline">Panduan Seduh</Link></li>
              <li><Link to="/tanya-jawab" className="hover:underline">Tanya Jawab</Link></li>
            </ul>
          </div>

          {/* Tentang */}
          <div className="md:col-span-2 space-y-2">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#DCEADF]">
              Tentang
            </h3>
            <ul className="space-y-1.5 text-xs sm:text-sm">
              <li><Link to="/tentang" className="hover:underline">Tentang &amp; Lokasi</Link></li>
              <li><Link to="/privasi" className="hover:underline">Kebijakan Privasi</Link></li>
              <li><Link to="/kebijakan-retur" className="hover:underline">Kebijakan Retur</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-white/15 pt-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-xs text-[#DCEADF]/85">
          <p>&copy; 2026 Tanabrew Roastery. Hak cipta dilindungi.</p>
          <p>Disangrai segar di Yogyakarta &amp; didistribusikan ke seluruh Indonesia.</p>
        </div>
      </div>
    </footer>
  );
}
