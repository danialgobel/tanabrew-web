import { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ShoppingBag, Menu, X, ChevronDown } from "lucide-react";
import { PRICELIST_URL, SHOPEE_STORE_URL } from "@/lib/storeApi";
import { smoothScrollToTop } from "@/lib/smoothScroll";
import { useLanguage } from "@/lib/i18n";

interface NavbarProps {
  cartCount: number;
  onOpenCart: () => void;
}

export function Navbar({ cartCount, onOpenCart }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [moreDesktopOpen, setMoreDesktopOpen] = useState(false);
  const [moreMobileOpen, setMoreMobileOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement | null>(null);
  const { pathname } = useLocation();
  const { lang, setLang, t } = useLanguage();

  const navLinks = [
    { to: "/katalog", label: t("Katalog", "Shop") },
    { to: "/panduan-seduh", label: t("Panduan Seduh", "Brew Guides") },
    { to: "/wholesale", label: "Wholesale" },
    { to: "/tentang", label: t("Tentang", "About") },
  ];

  useEffect(() => {
    setMobileMenuOpen(false);
    setMoreDesktopOpen(false);
    setMoreMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileMenuOpen(false);
        setMoreDesktopOpen(false);
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreDesktopOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onClickOutside);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onClickOutside);
    };
  }, []);

  const handleLogoClick = () => {
    if (pathname === "/") {
      smoothScrollToTop(850);
    }
  };

  const langToggle = (
    <div
      role="group"
      aria-label={t("Pilih bahasa", "Select language")}
      className="inline-flex items-center rounded-full border border-[#00381E]/20 bg-[#F4F7F3] p-0.5 text-[11px] font-bold"
    >
      <button
        type="button"
        onClick={() => setLang("en")}
        className={`rounded-full px-2.5 py-1 transition-colors duration-200 ${
          lang === "en" ? "bg-[#111A14] text-white" : "text-[#3E5244] hover:text-[#111A14]"
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLang("id")}
        className={`rounded-full px-2.5 py-1 transition-colors duration-200 ${
          lang === "id" ? "bg-[#111A14] text-white" : "text-[#3E5244] hover:text-[#111A14]"
        }`}
      >
        ID
      </button>
    </div>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-[#00381E]/10 bg-white shadow-[0_1px_8px_rgba(0,56,30,0.05)]">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 sm:px-6 lg:px-8 py-2">
        <Link
          to="/"
          onClick={handleLogoClick}
          className="inline-flex min-h-[44px] items-center rounded-lg pr-1 transition-opacity hover:opacity-85"
        >
          <img
            src="/logo-pricelist.png"
            alt="Logo Tanabrew Roastery"
            className="h-7 sm:h-9 object-contain"
          />
        </Link>

        <nav aria-label="Navigasi utama" className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => {
            const active =
              pathname === link.to ||
              (link.to === "/katalog" && pathname.startsWith("/produk/"));
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`inline-flex min-h-[40px] items-center rounded-lg px-3.5 text-sm font-medium transition-colors duration-300 ${
                  active
                    ? "text-[#00381E] font-semibold bg-[#DCEADF]/60"
                    : "text-[#00381E]/85 hover:text-[#00381E] hover:bg-[#00381E]/5"
                }`}
              >
                {link.label}
              </Link>
            );
          })}

          <div ref={moreRef} className="relative">
            <button
              type="button"
              aria-expanded={moreDesktopOpen}
              onClick={() => setMoreDesktopOpen((prev) => !prev)}
              className="inline-flex min-h-[40px] items-center gap-1 rounded-lg px-3.5 text-sm font-medium text-[#00381E]/85 hover:text-[#00381E] hover:bg-[#00381E]/5 transition-colors"
            >
              <span>{t("Lainnya", "More")}</span>
              <ChevronDown
                size={15}
                className={`transition-transform duration-300 ${moreDesktopOpen ? "rotate-180" : ""}`}
              />
            </button>

            <AnimatePresence>
              {moreDesktopOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute right-0 mt-2 w-80 rounded-2xl border border-[#00381E]/15 bg-white p-4 shadow-xl z-50"
                >
                  <div className="grid grid-cols-2 gap-4 text-xs">
                    <div className="space-y-1.5">
                      <p className="font-bold uppercase tracking-wider text-[10px] text-[#00512C]">
                        {t("Kategori & Layanan", "Shop & Services")}
                      </p>
                      <ul className="space-y-1">
                        <li><Link to="/katalog?brew=espresso" className="block py-1 text-[#111A14] hover:text-[#00512C]">{t("Kopi Espresso", "Espresso")}</Link></li>
                        <li><Link to="/katalog?brew=filter" className="block py-1 text-[#111A14] hover:text-[#00512C]">{t("Kopi Filter", "Filter")}</Link></li>
                        <li><Link to="/katalog?brew=other" className="block py-1 text-[#111A14] hover:text-[#00512C]">{t("Sirup & Bahan", "Syrups & Pantry")}</Link></li>
                        <li>
                          <a href={PRICELIST_URL} target="_blank" rel="noopener noreferrer" className="block py-1 text-[#111A14] hover:text-[#00512C]">
                            Price List PDF
                          </a>
                        </li>
                        <li>
                          <a href={SHOPEE_STORE_URL} target="_blank" rel="noopener noreferrer" className="block py-1 text-[#111A14] hover:text-[#00512C]">
                            Shopee Official
                          </a>
                        </li>
                      </ul>
                    </div>

                    <div className="space-y-1.5">
                      <p className="font-bold uppercase tracking-wider text-[10px] text-[#00512C]">
                        {t("Info & Bantuan", "Info & Help")}
                      </p>
                      <ul className="space-y-1">
                        <li><Link to="/tanya-jawab" className="block py-1 text-[#111A14] hover:text-[#00512C]">{t("Tanya Jawab", "FAQ")}</Link></li>
                        <li><Link to="/kebijakan-retur" className="block py-1 text-[#111A14] hover:text-[#00512C]">{t("Kebijakan Retur", "Return Policy")}</Link></li>
                        <li><Link to="/privasi" className="block py-1 text-[#111A14] hover:text-[#00512C]">{t("Kebijakan Privasi", "Privacy Policy")}</Link></li>
                      </ul>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          {langToggle}

          <button
            type="button"
            onClick={onOpenCart}
            aria-label={t(`Pesanan, ${cartCount} item dipilih`, `Cart, ${cartCount} items`)}
            className="inline-flex min-h-[38px] sm:min-h-[40px] items-center gap-1.5 rounded-lg bg-[#D98A2B] px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-xs sm:text-sm font-bold text-[#111A14] hover:brightness-95 active:scale-95 transition-all"
          >
            <ShoppingBag size={16} />
            <span className="hidden sm:inline">{t("Pesanan", "Cart")}</span>
            <span className="inline-flex min-w-[20px] items-center justify-center rounded-full bg-[#111A14] px-1.5 py-0.5 text-[11px] font-bold text-white">
              {cartCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={t("Buka menu navigasi", "Open navigation menu")}
            className="inline-flex md:hidden min-h-[38px] items-center gap-1 rounded-lg border border-[#00381E]/25 px-2.5 py-1.5 text-xs font-bold uppercase tracking-wide text-[#00381E] hover:bg-[#00381E]/5"
          >
            {mobileMenuOpen ? <X size={17} /> : <Menu size={17} />}
          </button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {mobileMenuOpen && (
          <motion.nav
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            aria-label="Navigasi mobile"
            className="md:hidden overflow-hidden border-t border-[#00381E]/10 bg-white px-4"
          >
            <div className="py-2.5 space-y-1">
              {navLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-[42px] items-center rounded-lg px-3 text-sm font-medium text-[#00381E] hover:bg-[#00381E]/8"
                >
                  {link.label}
                </Link>
              ))}

              <div className="border-t border-[#00381E]/10 pt-1">
                <button
                  type="button"
                  aria-expanded={moreMobileOpen}
                  onClick={() => setMoreMobileOpen((prev) => !prev)}
                  className="flex min-h-[42px] w-full items-center justify-between rounded-lg px-3 text-sm font-medium text-[#00381E] hover:bg-[#00381E]/8"
                >
                  <span>{t("Lainnya", "More")}</span>
                  <ChevronDown
                    size={16}
                    className={`transition-transform duration-300 ${moreMobileOpen ? "rotate-180" : ""}`}
                  />
                </button>

                <AnimatePresence initial={false}>
                  {moreMobileOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden pl-4 space-y-0.5 text-xs text-[#3E5244]"
                    >
                      <Link to="/katalog?brew=espresso" className="block py-2 px-2 rounded hover:bg-[#00381E]/5">{t("Kopi Espresso", "Espresso")}</Link>
                      <Link to="/katalog?brew=filter" className="block py-2 px-2 rounded hover:bg-[#00381E]/5">{t("Kopi Filter", "Filter")}</Link>
                      <Link to="/katalog?brew=other" className="block py-2 px-2 rounded hover:bg-[#00381E]/5">{t("Sirup & Bahan", "Syrups & Pantry")}</Link>
                      <a href={PRICELIST_URL} target="_blank" rel="noopener noreferrer" className="block py-2 px-2 rounded hover:bg-[#00381E]/5">Menu &amp; Price List PDF</a>
                      <a href={SHOPEE_STORE_URL} target="_blank" rel="noopener noreferrer" className="block py-2 px-2 rounded hover:bg-[#00381E]/5">Shopee Official</a>
                      <Link to="/tanya-jawab" className="block py-2 px-2 rounded hover:bg-[#00381E]/5">{t("Tanya Jawab", "FAQ")}</Link>
                      <Link to="/kebijakan-retur" className="block py-2 px-2 rounded hover:bg-[#00381E]/5">{t("Kebijakan Retur", "Return Policy")}</Link>
                      <Link to="/privasi" className="block py-2 px-2 rounded hover:bg-[#00381E]/5">{t("Kebijakan Privasi", "Privacy Policy")}</Link>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
