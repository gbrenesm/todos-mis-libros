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
const selectClass = "font-body text-sm text-text bg-background border border-card-border rounded-lg px-3 py-2.5 min-w-[160px]";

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

  return (
    <>
      {/* Alphabet tabs */}
      <div className="flex">
        <button
          type="button"
          onClick={() => setLetterFilter("")}
          className={`font-mono text-[13px] px-3.5 py-2 rounded-t-lg border border-b-0 border-card-border transition-colors ${
            letterFilter === ""
              ? "bg-primary text-primary-light border-primary"
              : "bg-highlight text-text-warm hover:bg-card"
          }`}
        >
          Todas
        </button>
        {alphabet.map((letter) => (
          <button
            key={letter}
            type="button"
            onClick={() => setLetterFilter(letterFilter === letter ? "" : letter)}
            className={`font-mono text-[13px] px-3.5 py-2 rounded-t-lg border border-b-0 border-card-border transition-colors ${
              letterFilter === letter
                ? "bg-primary text-primary-light border-primary"
                : "bg-highlight text-text-warm hover:bg-card"
            }`}
          >
            {letter}
          </button>
        ))}
      </div>

      {/* Filters */}
      <section className="flex gap-4 items-end p-5 bg-card border border-card-border rounded-[0_12px_12px_12px] mb-8">
        <label className="flex-1 flex flex-col gap-2">
          <span className={labelClass}>Buscar ficha</span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Nombre de autor o autora…"
            className={`${selectClass} w-full min-w-0`}
          />
        </label>
        <label className="flex flex-col gap-2">
          <span className={labelClass}>País</span>
          <select value={countryFilter} onChange={(e) => setCountryFilter(e.target.value)} className={selectClass}>
            <option value="">Todos los países</option>
            {countrys.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-2">
          <span className={labelClass}>Género</span>
          <select value={genderFilter} onChange={(e) => setGenderFilter(e.target.value)} className={selectClass}>
            <option value="">Todos los géneros</option>
            <option value="mujer">Mujer</option>
            <option value="hombre">Hombre</option>
            <option value="no definido">No definido</option>
          </select>
        </label>
        <label className="flex flex-col gap-2">
          <span className={labelClass}>Ordenar</span>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value as SortOption)} className={selectClass}>
            <option value="name-asc">Nombre A → Z</option>
            <option value="name-desc">Nombre Z → A</option>
          </select>
        </label>
      </section>

      {/* Author cards grid */}
      <section className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-5">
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
