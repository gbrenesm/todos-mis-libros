"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import type { Author } from "@/types/author";
import type { Country } from "@/types/country";

type AuthorsListProps = {
  authors: Author[];
  countrys: Country[];
};

type SortOption = "name-asc" | "name-desc";

const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const labelClass = "font-mono text-[11px] uppercase tracking-widest text-text-muted";
const selectClass = "font-body text-sm text-text bg-background border border-card-border rounded-lg px-3 py-2.5 min-w-[150px]";

function getInitials(name: string, lastname: string | null) {
  const first = name.charAt(0).toUpperCase();
  const second = (lastname ?? name.split(" ")[1] ?? "").charAt(0).toUpperCase();
  return `${first}${second}`;
}

function formatYears(birthday: number | null, death: number | null) {
  if (!birthday) return "—";
  if (death) return `${birthday} – ${death}`;
  return String(birthday);
}

export default function AuthorsList({ authors, countrys }: AuthorsListProps) {
  const [search, setSearch] = useState("");
  const [letterFilter, setLetterFilter] = useState("");
  const [countryFilter, setCountryFilter] = useState("");
  const [genderFilter, setGenderFilter] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("name-asc");
  const [showFilters, setShowFilters] = useState(false);

  const filtered = useMemo(() => {
    let result = authors.filter((a) => {
      if (letterFilter) {
        const firstChar = a.name.charAt(0).toUpperCase();
        if (firstChar !== letterFilter) return false;
      }
      if (countryFilter) {
        const countryName = countrys.find((c) => c.id === Number(countryFilter))?.name;
        if (countryName && !a.countries?.includes(countryName)) return false;
      }
      if (genderFilter && a.gender !== genderFilter) return false;
      if (search) {
        const fullName = `${a.name} ${a.lastname ?? ""}`.toLowerCase();
        if (!fullName.includes(search.toLowerCase())) return false;
      }
      return true;
    });

    result.sort((a, b) => {
      const nameA = `${a.name} ${a.lastname ?? ""}`;
      const nameB = `${b.name} ${b.lastname ?? ""}`;
      return sortBy === "name-asc" ? nameA.localeCompare(nameB) : nameB.localeCompare(nameA);
    });

    return result;
  }, [authors, letterFilter, countryFilter, genderFilter, search, sortBy, countrys]);

  const tabClass = (active: boolean) =>
    `font-mono text-[13px] px-3.5 py-2 rounded-t-lg border border-b-0 border-card-border transition-colors shrink-0 ${
      active
        ? "bg-primary text-primary-light border-primary"
        : "bg-highlight text-text-warm hover:bg-card"
    }`;

  return (
    <>
      {/* Alphabet tabs */}
      <div className="flex overflow-x-auto scrollbar-hide">
        <button
          type="button"
          onClick={() => setLetterFilter("")}
          className={tabClass(letterFilter === "")}
        >
          Todas
        </button>
        {alphabet.map((letter) => (
          <button
            key={letter}
            type="button"
            onClick={() => setLetterFilter(letterFilter === letter ? "" : letter)}
            className={tabClass(letterFilter === letter)}
          >
            {letter}
          </button>
        ))}
      </div>

      {/* Filters */}
      <section className="bg-card border border-card-border rounded-[0_12px_12px_12px] p-4 md:p-5 mb-8">
        <div className="flex gap-3 items-end">
          <label className="flex-1 flex flex-col gap-2">
            <span className={labelClass}>Buscar ficha</span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar ficha..."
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
            <span className={labelClass}>País</span>
            <select value={countryFilter} onChange={(e) => setCountryFilter(e.target.value)} className={`${selectClass} min-w-0`}>
              <option value="">Todos los países</option>
              {countrys.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </label>
          <label className="flex-1 min-w-[150px] flex flex-col gap-2">
            <span className={labelClass}>Género</span>
            <select value={genderFilter} onChange={(e) => setGenderFilter(e.target.value)} className={`${selectClass} min-w-0`}>
              <option value="">Todos los géneros</option>
              <option value="mujer">Mujer</option>
              <option value="hombre">Hombre</option>
              <option value="no definido">No definido</option>
            </select>
          </label>
          <label className="flex-1 min-w-[150px] flex flex-col gap-2">
            <span className={labelClass}>Ordenar</span>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value as SortOption)} className={`${selectClass} min-w-0`}>
              <option value="name-asc">Nombre A → Z</option>
              <option value="name-desc">Nombre Z → A</option>
            </select>
          </label>
        </div>
      </section>

      {/* Mobile: list rows */}
      <section className="md:hidden flex flex-col gap-3">
        {filtered.map((author) => (
          <Link
            key={author.id}
            href={`/authors/${author.id}`}
            className="flex items-center gap-3 bg-card border border-card-border rounded-xl px-4 py-3.5 no-underline hover:border-primary transition-colors"
          >
            <div className="w-[44px] h-[44px] shrink-0 rounded-full overflow-hidden border-2 border-primary">
              {author.photo ? (
                <img src={author.photo} alt="" className="w-full h-full object-cover" />
              ) : (
                <span className="w-full h-full flex items-center justify-center font-mono text-[13px] text-primary">
                  {getInitials(author.name, author.lastname)}
                </span>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-heading text-[16px] leading-[1.2] text-text truncate">
                {[author.name, author.lastname].filter(Boolean).join(" ")}
              </h3>
              <p className="font-mono text-[11px] uppercase tracking-widest text-primary mt-0.5 truncate">
                {author.countries || "—"}
              </p>
            </div>
            <span className="font-body text-sm text-text-muted shrink-0">
              {formatYears(author.birthday, author.death)}
            </span>
          </Link>
        ))}
      </section>

      {/* Desktop: grid cards */}
      <section className="hidden md:grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-5">
        {filtered.map((author, i) => (
          <Link
            key={author.id}
            href={`/authors/${author.id}`}
            className="relative block bg-card border border-card-border rounded-md px-5 pt-3.5 pb-10 no-underline shadow-[0_2px_0_var(--color-card-shadow),0_6px_14px_rgba(92,74,42,0.10)] hover:border-primary hover:-translate-y-[3px] transition-all"
          >
            {/* Card header */}
            <div className="flex justify-between items-center pb-2.5 border-b-2 border-terracotta-light mb-3">
              <span className="font-mono text-[13px] text-text-muted">
                N.º {String(i + 1).padStart(3, "0")}
              </span>
              {author.photo ? (
                <img src={author.photo} alt={author.name} className="w-[34px] h-[34px] rounded-full object-cover border-2 border-primary" />
              ) : (
                <span className="w-[34px] h-[34px] border-2 border-primary rounded-full flex items-center justify-center font-mono text-[13px] text-primary -rotate-[8deg]">
                  {getInitials(author.name, author.lastname)}
                </span>
              )}
            </div>

            {/* Name */}
            <h3 className="font-heading text-[19px] leading-[1.2] text-text min-h-[46px]">
              {author.name} {author.lastname}
            </h3>

            {/* Info lines */}
            <div className="font-body text-sm text-text border-b border-highlight py-[7px]">
              <span className="font-mono text-[11px] uppercase tracking-widest text-terracotta inline-block w-[46px]">País</span>
              {" "}{author.countries || "—"}
            </div>
            <div className="font-body text-sm text-text border-b border-highlight py-[7px]">
              <span className="font-mono text-[11px] uppercase tracking-widest text-terracotta inline-block w-[46px]">Años</span>
              {" "}{formatYears(author.birthday, author.death)}
            </div>

            {/* Paper hole */}
            <span className="absolute left-1/2 bottom-3 w-3.5 h-3.5 -ml-[7px] rounded-full bg-background shadow-[inset_0_1px_2px_rgba(92,74,42,0.35)]" />
          </Link>
        ))}
      </section>

      {filtered.length === 0 && (
        <p className="text-text-muted text-sm font-body mt-4">No se encontraron autores.</p>
      )}
    </>
  );
}
