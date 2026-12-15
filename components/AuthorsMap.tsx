"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ComposableMap,
  Geographies,
  Geography,
  ZoomableGroup,
} from "react-simple-maps";
import type { MapAuthor } from "@/services/authors";

const GEO_URL = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

type CountryData = {
  country: string;
  countryEs: string;
  count: number;
};

type AuthorsMapProps = {
  data: CountryData[];
  title: string;
  color: string;
  gradientSteps: string[];
  authors: MapAuthor[];
};

type Tooltip = {
  x: number;
  y: number;
  name: string;
  count: number | undefined;
};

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

export default function AuthorsMap({ data, title, color, gradientSteps, authors }: AuthorsMapProps) {
  const [selectedCountry, setSelectedCountry] = useState<string | null>(null);
  const [tooltip, setTooltip] = useState<Tooltip | null>(null);
  const maxCount = Math.max(...data.map((d) => d.count), 1);
  const countByCountry = new Map(data.map((d) => [d.country, d.count]));
  const countryEsMap = new Map(data.map((d) => [d.country, d.countryEs]));
  const sorted = [...data].sort((a, b) => b.count - a.count);

  function getColor(geoName: string) {
    const count = countByCountry.get(geoName);
    if (!count) return "#b0c4ce";
    const ratio = count / maxCount;
    const idx = Math.min(Math.floor(ratio * gradientSteps.length), gradientSteps.length - 1);
    return gradientSteps[idx];
  }

  const selectedCountryEs = selectedCountry
    ? data.find((d) => d.country === selectedCountry)?.countryEs
    : null;

  const filteredAuthors = selectedCountry
    ? authors.filter((a) => a.country_en === selectedCountry)
    : [];

  const uniqueAuthors = filteredAuthors.filter(
    (a, i, arr) => arr.findIndex((x) => x.id === a.id) === i
  );

  const topCountries = sorted.slice(0, 2);

  return (
    <div className="bg-card border border-card-border rounded-lg p-4 md:p-[22px_26px_28px] shadow-[0_2px_0_var(--color-card-shadow),0_6px_14px_rgba(92,74,42,0.10)]">
      <h2 className="font-heading text-xl text-text pb-3 border-b-2 border-terracotta-light mb-[18px]">
        {title}
      </h2>

      <div
        className="relative aspect-[16/10] rounded-md border border-card-border overflow-hidden"
        onMouseLeave={() => setTooltip(null)}
      >
        <ComposableMap
          projection="geoMercator"
          projectionConfig={{ scale: 120, center: [0, 30] }}
          style={{ width: "100%", height: "100%", backgroundColor: "#166088" }}
        >
          <ZoomableGroup>
            <Geographies geography={GEO_URL}>
              {({ geographies }) =>
                geographies.map((geo) => {
                  const name = geo.properties.name;
                  const count = countByCountry.get(name);
                  return (
                    <Geography
                      key={geo.rsmKey}
                      geography={geo}
                      fill={getColor(name)}
                      stroke={selectedCountry === name ? "#2C1A0E" : "#D9CEB0"}
                      strokeWidth={selectedCountry === name ? 2 : 0.5}
                      onClick={() => {
                        if (count) setSelectedCountry(selectedCountry === name ? null : name);
                      }}
                      onMouseMove={(e) => {
                        const rect = (e.currentTarget.closest("div") as HTMLElement)?.getBoundingClientRect();
                        if (rect) {
                          setTooltip({
                            x: e.clientX - rect.left,
                            y: e.clientY - rect.top,
                            name: countryEsMap.get(name) ?? name,
                            count,
                          });
                        }
                      }}
                      onMouseLeave={() => setTooltip(null)}
                      style={{
                        default: { outline: "none", cursor: count ? "pointer" : "default" },
                        hover: { outline: "none", opacity: 0.8, cursor: count ? "pointer" : "default" },
                        pressed: { outline: "none" },
                      }}
                    />
                  );
                })
              }
            </Geographies>
          </ZoomableGroup>
        </ComposableMap>

        {tooltip && (
          <div
            className="pointer-events-none absolute z-10 bg-text text-card font-body text-xs px-3 py-1.5 rounded-md shadow-lg whitespace-nowrap"
            style={{ left: tooltip.x + 12, top: tooltip.y - 32 }}
          >
            {tooltip.name}
            {tooltip.count != null && (
              <span className="font-medium ml-1.5">({tooltip.count})</span>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 mt-3.5 mb-[18px] font-mono text-[11px] uppercase tracking-widest text-text-muted">
        <span>menos</span>
        {gradientSteps.map((bg) => (
          <span key={bg} className="w-[22px] h-3 inline-block" style={{ backgroundColor: bg }} />
        ))}
        <span>más</span>
      </div>

      {data.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {sorted.map((d) => {
            const isTop = topCountries.some((t) => t.country === d.country);
            const isSelected = selectedCountry === d.country;
            return (
              <button
                type="button"
                key={d.country}
                onClick={() => setSelectedCountry(isSelected ? null : d.country)}
                className={`font-mono text-xs px-[11px] py-1 rounded-full border transition-opacity ${
                  isTop || isSelected
                    ? "text-card border-transparent"
                    : "text-text bg-background border-card-border"
                }`}
                style={
                  isTop || isSelected
                    ? { backgroundColor: color, borderColor: color }
                    : undefined
                }
              >
                {d.countryEs}: {d.count}
              </button>
            );
          })}
        </div>
      )}

      {selectedCountry && uniqueAuthors.length > 0 && (
        <div className="mt-6 pt-4 border-t border-dashed border-card-border">
          <h3 className="font-heading text-lg text-text mb-3">
            Autorxs — {selectedCountryEs}
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-[18px]">
            {uniqueAuthors.map((author) => (
              <Link
                key={author.id}
                href={`/authors/${author.id}`}
                className="relative block bg-card border border-card-border rounded-md px-4 pt-3 pb-8 no-underline shadow-[0_2px_0_var(--color-card-shadow),0_6px_14px_rgba(92,74,42,0.10)] hover:border-primary hover:-translate-y-[3px] transition-all"
              >
                <div className="flex justify-between items-center pb-2 border-b-2 border-terracotta-light mb-2.5">
                  <span className="font-mono text-[11px] text-text-muted">
                    {author.book_count} {author.book_count === 1 ? "libro" : "libros"}
                  </span>
                  {author.photo ? (
                    <img src={author.photo} alt={author.name} className="w-[30px] h-[30px] rounded-full object-cover border-2 border-primary" />
                  ) : (
                    <span className="w-[30px] h-[30px] border-2 border-primary rounded-full flex items-center justify-center font-mono text-[11px] text-primary -rotate-[8deg]">
                      {getInitials(author.name, author.lastname)}
                    </span>
                  )}
                </div>
                <h4 className="font-heading text-[16px] leading-[1.2] text-text">
                  {author.name} {author.lastname}
                </h4>
                <p className="font-body text-xs text-text-muted mt-1">
                  {formatYears(author.birthday, author.death)}
                </p>
                <span className="absolute left-1/2 bottom-2 w-3 h-3 -ml-1.5 rounded-full bg-background shadow-[inset_0_1px_2px_rgba(92,74,42,0.35)]" />
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
