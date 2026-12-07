"use client";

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

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  }

  return (
    <nav className="bg-background h-20 px-14 flex items-end justify-between border-b-4 border-double border-primary">
      <div className="self-center">
        <Link href="/" className="text-[32px] leading-none font-handwritten text-primary hover:opacity-80 transition-opacity">
          Todos mis libros
        </Link>
        <p className="mt-0.5 font-mono text-[11px] uppercase tracking-widest text-text-muted">
          Catálogo personal
        </p>
      </div>

      <div className="flex gap-1.5 -mb-[4px]">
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
    </nav>
  );
}
