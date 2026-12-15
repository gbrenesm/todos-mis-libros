"use client";

import { useState, useMemo } from "react";
import Link from "next/link";

type Editorial = {
  id: string;
  name: string;
  country: string;
  last_cover: string | null;
};

type Props = {
  editorials: Editorial[];
};

const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const labelClass = "font-mono text-[11px] uppercase tracking-widest text-text-muted";
const coverColors = [
  "#8B7A4A", "#C4965A", "#2C1A0E", "#2A6F6B",
  "#1D4A44", "#A8553B", "#8B6B55", "#C8755A",
  "#9F4A54", "#6F6A5E", "#3D3A36", "#8B5E3C",
];

function hashCode(str: string) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash + str.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

export default function EditorialsList({ editorials }: Props) {
  const [search, setSearch] = useState("");
  const [letterFilter, setLetterFilter] = useState("");

  const filtered = useMemo(() => {
    return editorials.filter((e) => {
      if (letterFilter && e.name.charAt(0).toUpperCase() !== letterFilter) return false;
      if (search && !e.name.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [editorials, letterFilter, search]);

  return (
    <>
      {/* Alphabet tabs */}
      <div className="flex overflow-x-auto scrollbar-hide">
        <button
          type="button"
          onClick={() => setLetterFilter("")}
          className={`font-mono text-[13px] px-3.5 py-2 rounded-t-lg border border-b-0 border-card-border transition-colors shrink-0 ${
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
            className={`font-mono text-[13px] px-3.5 py-2 rounded-t-lg border border-b-0 border-card-border transition-colors shrink-0 ${
              letterFilter === letter
                ? "bg-primary text-primary-light border-primary"
                : "bg-highlight text-text-warm hover:bg-card"
            }`}
          >
            {letter}
          </button>
        ))}
      </div>

      {/* Search */}
      <section className="p-4 md:p-5 bg-card border border-card-border rounded-[0_12px_12px_12px] mb-8">
        <label className="flex flex-col gap-2">
          <span className={labelClass}>Buscar editorial</span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Nombre de la editorial…"
            className="font-body text-sm text-text bg-background border border-card-border rounded-lg px-3 py-2.5 w-full"
          />
        </label>
      </section>

      {/* Editorial cards grid */}
      <section className="grid grid-cols-2 sm:grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-3 sm:gap-[18px]">
        {filtered.map((e) => {
          const color = coverColors[hashCode(e.name) % coverColors.length];
          return (
            <Link
              key={e.id}
              href={`/editorials/${e.id}`}
              className="relative block bg-card border border-card-border rounded-md p-3.5 pb-[38px] no-underline shadow-[0_2px_0_var(--color-card-shadow),0_6px_14px_rgba(92,74,42,0.10)] hover:border-primary hover:-translate-y-[3px] transition-all"
            >
              {/* Cover */}
              {e.last_cover ? (
                <div className="h-[190px] rounded-[3px_6px_6px_3px] border-l-[6px] border-black/[0.22] mb-3.5 overflow-hidden">
                  <img src={e.last_cover} alt={e.name} className="w-full h-full object-cover" />
                </div>
              ) : (
                <div
                  className="h-[190px] rounded-[3px_6px_6px_3px] border-l-[6px] border-black/[0.22] mb-3.5 flex items-center justify-center"
                  style={{ background: color }}
                />
              )}

              {/* Name */}
              <h3 className="font-heading text-lg leading-[1.2] text-text">
                {e.name}
              </h3>

              {/* Country */}
              <p className="font-mono text-xs uppercase tracking-wide text-terracotta mt-1.5">
                {e.country}
              </p>

              {/* Paper hole */}
              <span className="absolute left-1/2 bottom-3 w-3.5 h-3.5 -ml-[7px] rounded-full bg-background shadow-[inset_0_1px_2px_rgba(92,74,42,0.35)]" />
            </Link>
          );
        })}
      </section>

      {filtered.length === 0 && (
        <p className="text-text-muted text-sm font-body mt-4">No se encontraron editoriales.</p>
      )}
    </>
  );
}
