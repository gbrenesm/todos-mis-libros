"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "/", label: "Libros" },
  { href: "/quotes", label: "Citas" },
  { href: "/authors", label: "Autorxs" },
  { href: "/editorials", label: "Editoriales" },
  { href: "/maps", label: "Mapas" },
  { href: "/charts", label: "Gráficos" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  }

  return (
    <nav className="bg-background px-4 md:px-14 h-16 md:h-20 flex items-end justify-between border-b-4 border-double border-primary relative">
      {/* Logo */}
      <div className="self-center">
        <Link href="/" className="text-[26px] md:text-[32px] leading-none font-handwritten text-primary hover:opacity-80 transition-opacity">
          Todos mis libros
        </Link>
        <p className="hidden md:block mt-0.5 font-mono text-[11px] uppercase tracking-widest text-text-muted">
          Catálogo personal
        </p>
      </div>

      {/* Desktop tabs */}
      <div className="hidden md:flex gap-1.5 -mb-[4px]">
        {tabs.map((tab) => (
          <Link
            key={tab.href}
            href={tab.href}
            className={`font-mono text-[13px] uppercase tracking-wide px-4 pt-2.5 pb-2 border border-b-0 rounded-t-lg transition-colors ${
              isActive(tab.href)
                ? "bg-primary text-primary-light border-primary pb-[11px]"
                : "bg-highlight text-text-warm border-card-border hover:bg-card"
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </div>

      {/* Mobile hamburger */}
      <button
        type="button"
        onClick={() => setMenuOpen(!menuOpen)}
        className="md:hidden self-center flex items-center gap-2 bg-primary text-primary-light rounded-lg px-3.5 py-2 font-mono text-[11px] uppercase tracking-widest"
      >
        <span className="text-lg leading-none">≡</span>
        Menú
      </button>

      {/* Mobile dropdown */}
      {menuOpen && (
        <div className="md:hidden absolute top-full left-0 right-0 z-50 bg-card border border-card-border border-t-0 rounded-b-xl shadow-[0_8px_18px_rgba(92,74,42,0.15)]">
          {tabs.map((tab) => (
            <Link
              key={tab.href}
              href={tab.href}
              className={`block px-5 py-3.5 font-mono text-[13px] uppercase tracking-wide border-b border-dashed border-card-border last:border-b-0 transition-colors ${
                isActive(tab.href)
                  ? "text-primary font-medium bg-highlight"
                  : "text-text hover:bg-highlight"
              }`}
            >
              {tab.label}
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
}
