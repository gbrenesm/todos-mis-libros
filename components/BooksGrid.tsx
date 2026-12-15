"use client";

import { useState, useMemo, useRef, useEffect, useCallback } from "react";
import type { Book } from "@/types/book";
import BookCard from "@/components/BookCard";

const PAGE_SIZE = 30;

type Props = {
  books: Book[];
  readTotal: number;
  readThisYear: number;
  favorites: number;
};

type SortOption = "name-asc" | "name-desc" | "read-desc" | "read-asc" | "rating";

const sortLabels: Record<SortOption, string> = {
  "name-asc": "Nombre A→Z",
  "name-desc": "Nombre Z→A",
  "read-desc": "Última lectura ↓",
  "read-asc": "Última lectura ↑",
  "rating": "Calificación",
};

const ratingOrder: Record<string, number> = {
  preferido: 6,
  excelente: 5,
  "muy bueno": 4,
  bueno: 3,
  normal: 2.5,
  "más o menos": 2,
  malo: 1,
};

const labelClass = "font-mono text-[11px] uppercase tracking-widest text-text-muted";
const selectClass = "font-body text-sm text-text bg-background border border-card-border rounded-lg px-3 py-2.5 min-w-[150px]";

function loadFilters() {
  try {
    const saved = sessionStorage.getItem("booksGridFilters");
    if (saved) return JSON.parse(saved);
  } catch {}
  return null;
}

export default function BooksGrid({ books, readTotal, readThisYear, favorites }: Props) {
  const saved = useMemo(() => loadFilters(), []);
  const [search, setSearch] = useState(saved?.search ?? "");
  const [fictionFilter, setFictionFilter] = useState(saved?.fictionFilter ?? "");
  const [bookTypeFilter, setBookTypeFilter] = useState(saved?.bookTypeFilter ?? "");
  const [ratingFilter, setRatingFilter] = useState(saved?.ratingFilter ?? "");
  const [yearFilter, setYearFilter] = useState(saved?.yearFilter ?? "");
  const [editionFilter, setEditionFilter] = useState(saved?.editionFilter ?? "");
  const [tagFilter, setTagFilter] = useState(saved?.tagFilter ?? "");
  const [formatFilter, setFormatFilter] = useState(saved?.formatFilter ?? "");
  const [statusFilter, setStatusFilter] = useState(saved?.statusFilter ?? "");
  const [sortBy, setSortBy] = useState<SortOption>(saved?.sortBy ?? "read-desc");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const loaderRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    sessionStorage.setItem("booksGridFilters", JSON.stringify({
      search, fictionFilter, bookTypeFilter, ratingFilter, yearFilter,
      editionFilter, tagFilter, formatFilter, statusFilter, sortBy,
    }));
  }, [search, fictionFilter, bookTypeFilter, ratingFilter, yearFilter, editionFilter, tagFilter, formatFilter, statusFilter, sortBy]);

  const readYears = [...new Set(
    books.flatMap((b) => b.read_date?.map((d) => d.slice(0, 4)) ?? [])
  )].sort().reverse();

  const editionYears = [...new Set(
    books.map((b) => String(b.year))
  )].sort().reverse();

  const allTags = [...new Set(
    books.flatMap((b) => b.tags?.split(", ") ?? [])
  )].sort();

  const filtered = useMemo(() => {
    let result = books.filter((b) => {
      if (fictionFilter === "ficcion" && !b.fiction) return false;
      if (fictionFilter === "no-ficcion" && b.fiction) return false;
      if (bookTypeFilter && b.book_type !== bookTypeFilter) return false;
      if (ratingFilter && b.rating !== ratingFilter) return false;
      if (yearFilter && !b.read_date?.some((d) => d.startsWith(yearFilter))) return false;
      if (editionFilter && String(b.year) !== editionFilter) return false;
      if (tagFilter && !b.tags?.split(", ").includes(tagFilter)) return false;
      if (formatFilter && b.format !== formatFilter) return false;
      if (statusFilter && b.status !== statusFilter) return false;
      const term = search.toLowerCase();
      return (
        b.name.toLowerCase().includes(term) ||
        (b.authors ?? "").toLowerCase().includes(term)
      );
    });

    result.sort((a, b) => {
      switch (sortBy) {
        case "name-asc": return a.name.localeCompare(b.name);
        case "name-desc": return b.name.localeCompare(a.name);
        case "read-desc": {
          const aDate = a.read_date?.slice().sort().reverse()[0] ?? "";
          const bDate = b.read_date?.slice().sort().reverse()[0] ?? "";
          return bDate.localeCompare(aDate);
        }
        case "read-asc": {
          const aDate = a.read_date?.slice().sort()[0] ?? "9999";
          const bDate = b.read_date?.slice().sort()[0] ?? "9999";
          return aDate.localeCompare(bDate);
        }
        case "rating": return (ratingOrder[b.rating] ?? 0) - (ratingOrder[a.rating] ?? 0);
        default: return 0;
      }
    });

    return result;
  }, [books, fictionFilter, bookTypeFilter, ratingFilter, yearFilter, editionFilter, tagFilter, formatFilter, statusFilter, search, sortBy]);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [fictionFilter, bookTypeFilter, ratingFilter, yearFilter, editionFilter, tagFilter, formatFilter, statusFilter, search, sortBy]);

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
  }, [loadMore]);

  const visibleBooks = filtered.slice(0, visibleCount);

  const hasActiveFilters = fictionFilter || bookTypeFilter || ratingFilter || yearFilter || editionFilter || tagFilter || formatFilter || statusFilter || sortBy !== "read-desc";

  function clearAll() {
    setSearch("");
    setFictionFilter("");
    setBookTypeFilter("");
    setRatingFilter("");
    setYearFilter("");
    setEditionFilter("");
    setTagFilter("");
    setFormatFilter("");
    setStatusFilter("");
    setSortBy("read-desc");
    sessionStorage.removeItem("booksGridFilters");
  }

  const activeFilters: { label: string; clear: () => void }[] = [];
  if (fictionFilter) activeFilters.push({ label: fictionFilter === "ficcion" ? "Ficción" : "No ficción", clear: () => setFictionFilter("") });
  if (bookTypeFilter) activeFilters.push({ label: bookTypeFilter, clear: () => setBookTypeFilter("") });
  if (yearFilter) activeFilters.push({ label: yearFilter, clear: () => setYearFilter("") });
  if (editionFilter) activeFilters.push({ label: `Ed. ${editionFilter}`, clear: () => setEditionFilter("") });
  if (ratingFilter) activeFilters.push({ label: ratingFilter, clear: () => setRatingFilter("") });
  if (tagFilter) activeFilters.push({ label: tagFilter, clear: () => setTagFilter("") });
  if (formatFilter) activeFilters.push({ label: formatFilter, clear: () => setFormatFilter("") });
  if (statusFilter) activeFilters.push({ label: statusFilter === "por leer" ? "Por leer" : "Leído", clear: () => setStatusFilter("") });
  if (sortBy !== "read-desc") activeFilters.push({ label: sortLabels[sortBy], clear: () => setSortBy("read-desc") });

  const [showFilters, setShowFilters] = useState(false);

  const hasFilters = fictionFilter || bookTypeFilter || ratingFilter || yearFilter || editionFilter || tagFilter || formatFilter || statusFilter || search;

  return (
    <>
      {/* Stats strip */}
      <div className="flex bg-card border border-card-border rounded-xl mb-5">
        <div className="flex-1 px-3 py-2.5 md:px-5 md:py-4 border-r border-dashed border-card-border">
          <p className={labelClass}>Leídos</p>
          <p className="font-heading text-2xl md:text-[34px] leading-[1.1] text-text mt-1">{readTotal}</p>
        </div>
        <div className="flex-1 px-3 py-2.5 md:px-5 md:py-4 border-r border-dashed border-card-border">
          <p className={labelClass}>Este año</p>
          <p className="font-heading text-2xl md:text-[34px] leading-[1.1] text-text mt-1">{readThisYear}</p>
        </div>
        <div className="flex-1 px-3 py-2.5 md:px-5 md:py-4 border-r border-dashed border-card-border">
          <p className={labelClass}>Favoritos</p>
          <p className="font-heading text-2xl md:text-[34px] leading-[1.1] text-text mt-1">{favorites}</p>
        </div>
        <div className="flex-1 px-3 py-2.5 md:px-5 md:py-4">
          <p className={labelClass}>Total</p>
          <p className="font-heading text-2xl md:text-[34px] leading-[1.1] text-text mt-1">
            {hasFilters ? `${filtered.length} / ${books.length}` : books.length}
          </p>
        </div>
      </div>

      {/* Filters */}
      <section className="bg-card border border-card-border rounded-xl p-4 md:p-5 mb-8">
        <div className="flex gap-3 items-end">
          <label className="flex-1 flex flex-col gap-2">
            <span className={labelClass}>Buscar</span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Título o autor…"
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
          <label className="flex-1 min-w-[150px] flex flex-col gap-2">
            <span className={labelClass}>Tipo</span>
            <select value={fictionFilter} onChange={(e) => setFictionFilter(e.target.value)} className={`${selectClass} min-w-0`}>
              <option value="">Todos</option>
              <option value="ficcion">Ficción</option>
              <option value="no-ficcion">No ficción</option>
            </select>
          </label>

          <label className="flex-1 min-w-[150px] flex flex-col gap-2">
            <span className={labelClass}>Estado</span>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={`${selectClass} min-w-0`}>
              <option value="">Todos</option>
              <option value="leído">Leído</option>
              <option value="leyendo">Leyendo</option>
              <option value="por leer">Por leer</option>
            </select>
          </label>

          <label className="flex-1 min-w-[150px] flex flex-col gap-2">
            <span className={labelClass}>Año de lectura</span>
            <select value={yearFilter} onChange={(e) => setYearFilter(e.target.value)} className={`${selectClass} min-w-0`}>
              <option value="">Todos</option>
              {readYears.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
          </label>

          <label className="flex-1 min-w-[150px] flex flex-col gap-2">
            <span className={labelClass}>Primera edición</span>
            <select value={editionFilter} onChange={(e) => setEditionFilter(e.target.value)} className={`${selectClass} min-w-0`}>
              <option value="">Todas</option>
              {editionYears.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
          </label>

          <label className="flex-1 min-w-[150px] flex flex-col gap-2">
            <span className={labelClass}>Calificación</span>
            <select value={ratingFilter} onChange={(e) => setRatingFilter(e.target.value)} className={`${selectClass} min-w-0`}>
              <option value="">Todas</option>
              <option value="preferido">Preferido</option>
              <option value="excelente">Excelente</option>
              <option value="muy bueno">Muy bueno</option>
              <option value="bueno">Bueno</option>
              <option value="normal">Normal</option>
              <option value="más o menos">Más o menos</option>
              <option value="malo">Malo</option>
            </select>
          </label>

          <label className="flex-1 min-w-[150px] flex flex-col gap-2">
            <span className={labelClass}>Etiqueta</span>
            <select value={tagFilter} onChange={(e) => setTagFilter(e.target.value)} className={`${selectClass} min-w-0`}>
              <option value="">Todas</option>
              {allTags.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </label>

          <label className="flex-1 min-w-[150px] flex flex-col gap-2">
            <span className={labelClass}>Ordenar</span>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value as SortOption)} className={`${selectClass} min-w-0`}>
              <option value="name-asc">Nombre A → Z</option>
              <option value="name-desc">Nombre Z → A</option>
              <option value="read-desc">Fecha de lectura ↓</option>
              <option value="read-asc">Fecha de lectura ↑</option>
              <option value="rating">Calificación</option>
            </select>
          </label>
        </div>

        {hasActiveFilters && (
          <div className="mt-4 pt-4 border-t border-dashed border-card-border">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 flex-wrap">
                <span className={labelClass}>Activos:</span>
                <div className="flex flex-wrap gap-2">
                  {activeFilters.map((f) => (
                    <span
                      key={f.label}
                      className="bg-primary text-primary-light font-mono text-[11px] rounded-full px-3 py-1 flex items-center gap-1.5"
                    >
                      {f.label}
                      <button type="button" onClick={f.clear} className="hover:opacity-70">×</button>
                    </span>
                  ))}
                </div>
              </div>
              <button
                type="button"
                onClick={clearAll}
                className="text-[11px] font-mono text-terracotta underline hover:opacity-70 whitespace-nowrap ml-3"
              >
                Limpiar todo
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Book grid */}
      <section className="grid grid-cols-2 sm:grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-3 sm:gap-[18px]">
        {visibleBooks.map((book) => (
          <BookCard key={book.id} book={book} />
        ))}
      </section>

      {visibleCount < filtered.length && (
        <div ref={loaderRef} className="flex justify-center py-8">
          <span className="text-sm font-body text-text-muted">Cargando más libros…</span>
        </div>
      )}

      {filtered.length === 0 && (
        <p className="text-text-muted text-sm font-body mt-4">No se encontraron libros.</p>
      )}
    </>
  );
}
