"use client";

import { useState } from "react";
import {
  ComposableMap,
  Geographies,
  Geography,
  ZoomableGroup,
} from "react-simple-maps";
import type { Book } from "@/types/book";
import BookCard from "@/components/BookCard";

const GEO_URL = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

type CountryData = {
  country: string;
  countryEs: string;
  count: number;
};

type MapBook = Book & {
  country_en: string;
  author_gender: string;
};

type AuthorsMapProps = {
  data: CountryData[];
  title: string;
  color: string;
  gradientSteps: string[];
  books: MapBook[];
};

type Tooltip = {
  x: number;
  y: number;
  name: string;
  count: number | undefined;
};

export default function AuthorsMap({ data, title, color, gradientSteps, books }: AuthorsMapProps) {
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

  const filteredBooks = selectedCountry
    ? books.filter((b) => b.country_en === selectedCountry)
    : [];

  const uniqueBooks = filteredBooks.filter(
    (b, i, arr) => arr.findIndex((x) => x.id === b.id) === i
  );

  const topCountries = sorted.slice(0, 2);

  return (
    <div className="bg-card border border-card-border rounded-lg p-[22px_26px_28px] shadow-[0_2px_0_var(--color-card-shadow),0_6px_14px_rgba(92,74,42,0.10)]">
      {/* Card title */}
      <h2 className="font-heading text-xl text-text pb-3 border-b-2 border-terracotta-light mb-[18px]">
        {title}
      </h2>

      {/* Map */}
      <div
        className="relative h-[330px] rounded-md border border-card-border overflow-hidden"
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

        {/* Tooltip */}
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

      {/* Legend */}
      <div className="flex items-center gap-2 mt-3.5 mb-[18px] font-mono text-[11px] uppercase tracking-widest text-text-muted">
        <span>menos</span>
        {gradientSteps.map((bg) => (
          <span key={bg} className="w-[22px] h-3 inline-block" style={{ backgroundColor: bg }} />
        ))}
        <span>más</span>
      </div>

      {/* Country pills */}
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

      {/* Books for selected country */}
      {selectedCountry && uniqueBooks.length > 0 && (
        <div className="mt-6 pt-4 border-t border-dashed border-card-border">
          <h3 className="font-heading text-lg text-text mb-3">
            Libros — {selectedCountryEs}
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-[18px]">
            {uniqueBooks.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
