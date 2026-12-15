"use client";

import { useState, useMemo } from "react";
import type { Book } from "@/types/book";

type CountRow = { label: string; count: number };

type GroupKey =
  | "year"
  | "format"
  | "rating"
  | "book_type"
  | "fiction"
  | "in_library"
  | "status"
  | "editorial"
  | "decade";

const GROUP_OPTIONS: { value: GroupKey; label: string }[] = [
  { value: "year", label: "Año de lectura" },
  { value: "format", label: "Formato" },
  { value: "rating", label: "Calificación" },
  { value: "book_type", label: "Tipo de libro" },
  { value: "fiction", label: "Ficción / No ficción" },
  { value: "in_library", label: "En biblioteca" },
  { value: "status", label: "Estado" },
  { value: "editorial", label: "Editorial" },
  { value: "decade", label: "Década de edición" },
];

const COLORS: Record<string, string> = {
  preferido: "#A8553B",
  excelente: "#2A6F6B",
  "muy bueno": "#1D4A44",
  bueno: "#C4965A",
  normal: "#C8755A",
  "más o menos": "#8B7B63",
  malo: "#2C1A0E",
  "físico": "#C8755A",
  digital: "#1D4A44",
  audiolibro: "#9F4A54",
  novela: "#9F4A54",
  cuentos: "#C4965A",
  ensayo: "#1D4A44",
  "poesía": "#8B5E3C",
  "Ficción": "#A8553B",
  "No ficción": "#8B5E3C",
  "Sí": "#1D4A44",
  "No": "#C8755A",
  "leído": "#1D4A44",
  leyendo: "#C4965A",
  "por leer": "#C8755A",
};

const PALETTE = ["#1D4A44", "#A8553B", "#C4965A", "#9F4A54", "#8B5E3C", "#2A6F6B", "#C8755A", "#8B7B63", "#2C1A0E", "#3D3A36"];

function cap(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function getColor(label: string, i: number) {
  return COLORS[label] ?? PALETTE[i % PALETTE.length];
}

const labelClass = "font-mono text-[11px] uppercase tracking-widest text-text-muted";
const selectClass = "font-body text-sm text-text bg-background border border-card-border rounded-lg px-3 py-2.5";

function groupBooks(books: Book[], key: GroupKey): CountRow[] {
  const counts = new Map<string, number>();

  for (const b of books) {
    let labels: string[];
    switch (key) {
      case "year":
        labels = b.read_date?.map((d) => d.slice(0, 4)) ?? [];
        break;
      case "format":
        labels = [b.format];
        break;
      case "rating":
        labels = [b.rating];
        break;
      case "book_type":
        labels = [b.book_type];
        break;
      case "fiction":
        labels = [b.fiction ? "Ficción" : "No ficción"];
        break;
      case "in_library":
        labels = [b.in_library ? "Sí" : "No"];
        break;
      case "status":
        labels = [b.status];
        break;
      case "editorial":
        labels = [b.editorial || "Sin editorial"];
        break;
      case "decade":
        labels = [String(Math.floor(b.year / 10) * 10) + "s"];
        break;
      default:
        labels = [];
    }
    for (const l of labels) {
      counts.set(l, (counts.get(l) ?? 0) + 1);
    }
  }

  const rows = [...counts.entries()].map(([label, count]) => ({ label, count }));

  if (key === "year" || key === "decade") {
    rows.sort((a, b) => a.label.localeCompare(b.label));
  } else {
    rows.sort((a, b) => b.count - a.count);
  }

  return rows;
}

export default function ChartExplorer({ books }: { books: Book[] }) {
  const [groupBy, setGroupBy] = useState<GroupKey>("format");
  const [yearFilter, setYearFilter] = useState("");
  const [formatFilter, setFormatFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [fictionFilter, setFictionFilter] = useState("");
  const [libraryFilter, setLibraryFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [ratingFilter, setRatingFilter] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  const readYears = useMemo(() => {
    const years = new Set<string>();
    books.forEach((b) => b.read_date?.forEach((d) => years.add(d.slice(0, 4))));
    return [...years].sort().reverse();
  }, [books]);

  const filtered = useMemo(() => {
    return books.filter((b) => {
      if (yearFilter && !b.read_date?.some((d) => d.startsWith(yearFilter))) return false;
      if (formatFilter && b.format !== formatFilter) return false;
      if (statusFilter && b.status !== statusFilter) return false;
      if (fictionFilter === "true" && !b.fiction) return false;
      if (fictionFilter === "false" && b.fiction) return false;
      if (libraryFilter === "true" && !b.in_library) return false;
      if (libraryFilter === "false" && b.in_library) return false;
      if (typeFilter && b.book_type !== typeFilter) return false;
      if (ratingFilter && b.rating !== ratingFilter) return false;
      return true;
    });
  }, [books, yearFilter, formatFilter, statusFilter, fictionFilter, libraryFilter, typeFilter, ratingFilter]);

  const data = useMemo(() => groupBooks(filtered, groupBy), [filtered, groupBy]);
  const total = data.reduce((sum, d) => sum + d.count, 0);
  const maxCount = Math.max(...data.map((d) => d.count), 1);

  const hasFilters = yearFilter || formatFilter || statusFilter || fictionFilter || libraryFilter || typeFilter || ratingFilter;

  function clearFilters() {
    setYearFilter("");
    setFormatFilter("");
    setStatusFilter("");
    setFictionFilter("");
    setLibraryFilter("");
    setTypeFilter("");
    setRatingFilter("");
  }

  return (
    <div className="bg-card border border-card-border rounded-lg p-4 md:p-[22px_26px_28px] shadow-[0_2px_0_var(--color-card-shadow),0_6px_14px_rgba(92,74,42,0.10)]">
      <h3 className="font-heading text-xl text-text pb-3 border-b-2 border-terracotta-light mb-[18px]">
        Explorador
      </h3>

      {/* Controls */}
      <div className="flex flex-col gap-4 mb-6">
        {/* Group by */}
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-end">
          <label className="flex flex-col gap-1.5 flex-1 min-w-0">
            <span className={labelClass}>Agrupar por</span>
            <select
              value={groupBy}
              onChange={(e) => setGroupBy(e.target.value as GroupKey)}
              className={`${selectClass} w-full font-medium`}
            >
              {GROUP_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={() => setShowFilters(!showFilters)}
            className="md:hidden bg-primary text-primary-light rounded-lg px-4 py-2.5 font-mono text-[11px] uppercase tracking-widest whitespace-nowrap"
          >
            Filtros {showFilters ? "▲" : "▼"}
          </button>
        </div>

        {/* Filters */}
        <div className={`${showFilters ? "flex" : "hidden"} md:flex flex-wrap gap-3`}>
          <label className="flex flex-col gap-1 flex-1 min-w-[130px]">
            <span className={labelClass}>Año</span>
            <select value={yearFilter} onChange={(e) => setYearFilter(e.target.value)} className={selectClass}>
              <option value="">Todos</option>
              {readYears.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
          </label>
          <label className="flex flex-col gap-1 flex-1 min-w-[130px]">
            <span className={labelClass}>Formato</span>
            <select value={formatFilter} onChange={(e) => setFormatFilter(e.target.value)} className={selectClass}>
              <option value="">Todos</option>
              <option value="físico">Físico</option>
              <option value="digital">Digital</option>
              <option value="audiolibro">Audiolibro</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 flex-1 min-w-[130px]">
            <span className={labelClass}>Estado</span>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={selectClass}>
              <option value="">Todos</option>
              <option value="leído">Leído</option>
              <option value="leyendo">Leyendo</option>
              <option value="por leer">Por leer</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 flex-1 min-w-[130px]">
            <span className={labelClass}>Ficción</span>
            <select value={fictionFilter} onChange={(e) => setFictionFilter(e.target.value)} className={selectClass}>
              <option value="">Todos</option>
              <option value="true">Ficción</option>
              <option value="false">No ficción</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 flex-1 min-w-[130px]">
            <span className={labelClass}>Biblioteca</span>
            <select value={libraryFilter} onChange={(e) => setLibraryFilter(e.target.value)} className={selectClass}>
              <option value="">Todos</option>
              <option value="true">Sí</option>
              <option value="false">No</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 flex-1 min-w-[130px]">
            <span className={labelClass}>Tipo</span>
            <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className={selectClass}>
              <option value="">Todos</option>
              <option value="novela">Novela</option>
              <option value="cuentos">Cuentos</option>
              <option value="ensayo">Ensayo</option>
              <option value="poesía">Poesía</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 flex-1 min-w-[130px]">
            <span className={labelClass}>Calificación</span>
            <select value={ratingFilter} onChange={(e) => setRatingFilter(e.target.value)} className={selectClass}>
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
        </div>

        {hasFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="text-[11px] font-mono text-terracotta underline hover:opacity-70 self-start"
          >
            Limpiar filtros
          </button>
        )}
      </div>

      {/* Result count */}
      <p className={labelClass + " mb-4"}>
        {total} {total === 1 ? "libro" : "libros"}{hasFilters ? " (filtrado)" : ""}
      </p>

      {/* Chart */}
      {data.length === 0 ? (
        <p className="text-text-muted text-sm font-body py-8 text-center">No hay libros con estos filtros.</p>
      ) : data.length <= 12 ? (
        /* Stacked bar + legend for small datasets */
        <>
          <div className="w-full h-[30px] rounded-full overflow-hidden flex mb-4">
            {data.map((d, i) => (
              <div
                key={d.label}
                style={{ flex: d.count, backgroundColor: getColor(d.label, i) }}
              />
            ))}
          </div>
          <div className="flex flex-col">
            {data.map((d, i) => {
              const pct = total > 0 ? Math.round((d.count / total) * 100) : 0;
              return (
                <div key={d.label} className="flex items-center justify-between py-2.5 border-b border-dashed border-card-border last:border-b-0">
                  <span className="flex items-center gap-2 font-body text-sm text-text">
                    <i
                      className="w-2.5 h-2.5 rounded-full inline-block shrink-0"
                      style={{ backgroundColor: getColor(d.label, i) }}
                    />
                    {cap(d.label)}
                  </span>
                  <span className="font-body text-sm text-text">
                    <b className="font-medium">{d.count}</b>
                    <span className="text-text-muted ml-1.5">({pct}%)</span>
                  </span>
                </div>
              );
            })}
          </div>
        </>
      ) : (
        /* Horizontal bars for large datasets */
        <div className="flex flex-col gap-2">
          {data.slice(0, 20).map((d, i) => {
            const width = (d.count / maxCount) * 100;
            return (
              <div key={d.label} className="flex items-center gap-3 font-body text-[13px] text-text">
                <span className="w-[100px] md:w-[140px] text-right text-text-muted shrink-0 truncate">
                  {cap(d.label)}
                </span>
                <span className="flex-1 h-2.5 bg-highlight rounded-full overflow-hidden">
                  <b className="block h-full rounded-full" style={{ width: `${width}%`, backgroundColor: getColor(d.label, i) }} />
                </span>
                <span className="w-7 font-medium">{d.count}</span>
              </div>
            );
          })}
          {data.length > 20 && (
            <p className="text-text-muted text-xs font-mono mt-1">+ {data.length - 20} más</p>
          )}
        </div>
      )}
    </div>
  );
}
