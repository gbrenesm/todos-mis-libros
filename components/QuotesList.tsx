"use client";

import { useState, useMemo, useRef, useEffect, useCallback } from "react";
import Link from "next/link";
import type { QuoteWithBook } from "@/services/quotes";

const PAGE_SIZE = 18;

type Props = {
  quotes: QuoteWithBook[];
  books: { id: string; name: string }[];
  authors: { id: string; name: string }[];
};

type SortOption = "random" | "book-asc" | "book-desc" | "author-asc" | "author-desc";

const sortLabels: Record<SortOption, string> = {
  random: "Aleatorio",
  "book-asc": "Libro A → Z",
  "book-desc": "Libro Z → A",
  "author-asc": "Autorx A → Z",
  "author-desc": "Autorx Z → A",
};

function wrapQuotes(html: string): string {
  const open = "«";
  const close = "»";
  let result = html.replace(/^(<p[^>]*>)/, `$1${open}`);
  if (result === html) result = open + result;
  const lastClose = result.lastIndexOf("</p>");
  if (lastClose !== -1) {
    result = result.slice(0, lastClose) + close + result.slice(lastClose);
  } else {
    result = result + close;
  }
  return result;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const labelClass = "font-mono text-[11px] uppercase tracking-widest text-text-muted";
const selectClass = "font-body text-sm text-text bg-background border border-card-border rounded-lg px-3 py-2.5 min-w-[150px]";

export default function QuotesList({ quotes, books, authors }: Props) {
  const [search, setSearch] = useState("");
  const [bookFilter, setBookFilter] = useState("");
  const [authorFilter, setAuthorFilter] = useState("");
  const [locationFilter, setLocationFilter] = useState("");
  const [sort, setSort] = useState<SortOption>("random");
  const [showFilters, setShowFilters] = useState(false);

  const [shuffled] = useState(() => shuffle(quotes));
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const loaderRef = useRef<HTMLDivElement>(null);

  const filtered = useMemo(() => {
    let list = sort === "random" ? shuffled : [...quotes];

    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (c) =>
          c.quote.toLowerCase().includes(q) ||
          c.book_name.toLowerCase().includes(q) ||
          c.author_name.toLowerCase().includes(q)
      );
    }

    if (bookFilter) list = list.filter((c) => c.book_id === bookFilter);
    if (authorFilter) list = list.filter((c) => (c.author_id ?? c.author_name) === authorFilter);
    if (locationFilter === "libreta") list = list.filter((c) => c.libreta);
    if (locationFilter === "digital") list = list.filter((c) => !c.libreta);

    if (sort === "book-asc") list.sort((a, b) => a.book_name.localeCompare(b.book_name));
    if (sort === "book-desc") list.sort((a, b) => b.book_name.localeCompare(a.book_name));
    if (sort === "author-asc") list.sort((a, b) => a.author_name.localeCompare(b.author_name));
    if (sort === "author-desc") list.sort((a, b) => b.author_name.localeCompare(a.author_name));

    return list;
  }, [quotes, shuffled, search, bookFilter, authorFilter, locationFilter, sort]);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [search, bookFilter, authorFilter, locationFilter, sort]);

  const loadMore = useCallback(() => {
    setVisibleCount((prev) => Math.min(prev + PAGE_SIZE, filtered.length));
  }, [filtered.length]);

  useEffect(() => {
    const el = loaderRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) loadMore();
      },
      { rootMargin: "200px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [loadMore, visibleCount]);

  const visible = filtered.slice(0, visibleCount);

  return (
    <>
      {/* Filter card */}
      <div className="bg-card border border-card-border rounded-xl p-4 md:p-5 mb-8 shadow-[0_2px_0_var(--color-card-shadow),0_6px_14px_rgba(92,74,42,0.08)]">
        <div className="flex gap-3 items-end">
          <label className="flex-1 flex flex-col gap-2">
            <span className="hidden md:block"><span className={labelClass}>Buscar en las citas</span></span>
            <input
              type="text"
              placeholder="Palabra o frase..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={`${selectClass} w-full min-w-0`}
            />
          </label>
          <button
            type="button"
            onClick={() => setShowFilters(!showFilters)}
            className="md:hidden bg-primary text-primary-light rounded-lg px-4 py-2.5 font-mono text-[11px] uppercase tracking-widest whitespace-nowrap"
          >
            Filtros {showFilters ? "▲" : "▼"}
          </button>
        </div>

        <div className={`${showFilters ? "flex" : "hidden"} md:flex flex-wrap gap-4 mt-4`}>
          <label className="flex-1 min-w-[150px] flex flex-col gap-1">
            <span className={labelClass}>Libro</span>
            <select value={bookFilter} onChange={(e) => setBookFilter(e.target.value)} className={`${selectClass} min-w-0`}>
              <option value="">Todos los libros</option>
              {books.map((b) => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
          </label>
          <label className="flex-1 min-w-[150px] flex flex-col gap-1">
            <span className={labelClass}>Autorx</span>
            <select value={authorFilter} onChange={(e) => setAuthorFilter(e.target.value)} className={`${selectClass} min-w-0`}>
              <option value="">Todxs</option>
              {authors.map((a) => (
                <option key={a.id} value={a.id}>{a.name}</option>
              ))}
            </select>
          </label>
          <label className="flex-1 min-w-[150px] flex flex-col gap-1">
            <span className={labelClass}>Ubicación</span>
            <select value={locationFilter} onChange={(e) => setLocationFilter(e.target.value)} className={`${selectClass} min-w-0`}>
              <option value="">Todas</option>
              <option value="libreta">En libreta</option>
              <option value="digital">Digital</option>
            </select>
          </label>
          <label className="flex-1 min-w-[150px] flex flex-col gap-1">
            <span className={labelClass}>Ordenar</span>
            <select value={sort} onChange={(e) => setSort(e.target.value as SortOption)} className={`${selectClass} min-w-0`}>
              {Object.entries(sortLabels).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {/* Masonry grid */}
      <div className="columns-1 md:columns-2 lg:columns-3 gap-5 [column-fill:_balance]">
        {visible.map((q) => (
          <div
            key={q.id}
            className="break-inside-avoid mb-5 bg-card border border-card-border border-l-[6px] border-l-purple rounded-xl px-4 pt-5 pb-4 md:px-6 md:pt-6 md:pb-5 shadow-[0_2px_0_var(--color-card-shadow),0_4px_10px_rgba(92,74,42,0.06)] relative"
          >
            {/* Corner folds */}
            <span className="absolute top-2 left-2 w-3 h-3 border-t border-l border-card-border rounded-tl-sm opacity-50" />
            <span className="absolute top-2 right-2 w-3 h-3 border-t border-r border-card-border rounded-tr-sm opacity-50" />
            <span className="absolute bottom-2 left-2 w-3 h-3 border-b border-l border-card-border rounded-bl-sm opacity-50" />
            <span className="absolute bottom-2 right-2 w-3 h-3 border-b border-r border-card-border rounded-br-sm opacity-50" />

            {/* Quote text */}
            <div
              className="font-heading text-[17px] leading-[1.55] text-text font-semibold mb-4 overflow-wrap-anywhere hyphens-auto" lang="es"
              dangerouslySetInnerHTML={{ __html: wrapQuotes(q.quote) }}
            />

            {/* Separator */}
            <div className="border-t border-dotted border-card-border mb-3" />

            {/* Book + author info */}
            <Link href={`/books/${q.book_id}`} className="hover:opacity-80 transition-opacity">
              <p className="font-body text-[14px] font-semibold text-primary leading-tight">{q.book_name}</p>
            </Link>
            {q.author_name && (
              q.author_id ? (
                <Link href={`/authors/${q.author_id}`} className="font-body text-[13px] text-brown hover:opacity-80 transition-opacity">
                  {q.author_name}
                </Link>
              ) : (
                <p className="font-body text-[13px] text-brown">{q.author_name}</p>
              )
            )}
            <p className="font-mono text-[10px] uppercase tracking-widest text-text-muted mt-1.5">
              {q.pages && <>Página {q.pages}</>}
              {q.pages && " · "}
              {q.libreta ? "En libreta" : "Digital"}
            </p>
          </div>
        ))}
      </div>

      {visibleCount < filtered.length && (
        <div ref={loaderRef} className="flex justify-center py-8">
          <span className="text-sm font-body text-text-muted">Cargando más citas…</span>
        </div>
      )}

      {filtered.length === 0 && (
        <p className="text-text-muted text-sm font-body text-center py-12">No se encontraron citas.</p>
      )}
    </>
  );
}
