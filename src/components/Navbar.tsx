import { useState, useEffect } from "react";
import { ShoppingBag, Menu, X } from "lucide-react";

interface NavbarProps {
  cartCount: number;
  onOpenCart: () => void;
}

const NAV_LINKS = [
  { href: "#katalog", label: "Katalog" },
  { href: "#tentang", label: "Tentang" },
  { href: "#lokasi", label: "Lokasi" },
  { href: "#kontak", label: "Kontak" },
];

export function Navbar({ cartCount, onOpenCart }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-[#00381E]/10 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
        <a
          href="#top"
          className="inline-flex min-h-[44px] items-center rounded-lg pr-2"
        >
          <img
            src="/logo-pricelist.png"
            alt="Logo Tanabrew Roastery"
            className="h-9 object-contain"
          />
        </a>

        <nav aria-label="Navigasi utama" className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="inline-flex min-h-[44px] items-center rounded-lg px-4 text-sm font-semibold text-[#00381E] hover:bg-[#00381E]/8 transition-colors"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Pesanan, ${cartCount} item dipilih`}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#D98A2B] px-3.5 py-2 text-sm font-bold text-[#111A14] hover:brightness-95 transition-all"
          >
            <ShoppingBag size={18} />
            <span>Pesanan</span>
            <span className="inline-flex min-w-[24px] items-center justify-center rounded-full bg-[#111A14] px-1.5 py-0.5 text-xs font-bold text-white">
              {cartCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label="Buka menu navigasi"
            className="inline-flex md:hidden min-h-[44px] items-center gap-1.5 rounded-lg border border-[#00381E]/25 px-3 py-2 text-xs font-bold uppercase tracking-wide text-[#00381E] hover:bg-[#00381E]/8"
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            <span>Menu</span>
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          aria-label="Navigasi mobile"
          className="md:hidden border-t border-[#00381E]/10 bg-white px-4 py-3 space-y-1"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className="flex min-h-[44px] items-center rounded-lg px-3 text-sm font-semibold text-[#00381E] hover:bg-[#00381E]/8"
            >
              {link.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
