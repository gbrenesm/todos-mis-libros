"use client";

type CountRow = { label: string; count: number };

function cap(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

const cardClass = "bg-card border border-card-border rounded-lg p-[22px_26px_28px] shadow-[0_2px_0_var(--color-card-shadow),0_6px_14px_rgba(92,74,42,0.10)]";
const titleClass = "font-heading text-xl text-text pb-3 border-b-2 border-terracotta-light mb-[18px]";

const RATING_COLORS: Record<string, string> = {
  bueno: "#C4965A",
  "muy bueno": "#1D4A44",
  excelente: "#2A6F6B",
  preferido: "#A8553B",
  normal: "#C8755A",
  "más o menos": "#8B7B63",
  malo: "#2C1A0E",
};

const TYPE_COLORS: Record<string, string> = {
  novela: "#9F4A54",
  cuentos: "#C4965A",
  ensayo: "#1D4A44",
  "poesía": "#8B5E3C",
};

const FORMAT_COLORS: Record<string, string> = {
  "físico": "#C8755A",
  digital: "#1D4A44",
  audiolibro: "#9F4A54",
};

const FICTION_COLORS: Record<string, string> = {
  "Ficción": "#A8553B",
  "No ficción": "#8B5E3C",
};

const STATUS_COLORS: Record<string, string> = {
  "Leídos": "#1D4A44",
  "Por leer": "#C8755A",
};

const GENDER_COLORS: Record<string, string> = {
  mujer: "#9F4A54",
  hombre: "#C4965A",
  "no definido": "#8B5E3C",
};

export function BarChartSection({ title, data }: { title: string; data: CountRow[] }) {
  const maxCount = Math.max(...data.map((d) => d.count), 1);

  return (
    <div className={cardClass}>
      <h3 className={titleClass}>{title}</h3>
      <div className="overflow-x-auto scrollbar-hide -mx-[26px] px-[26px]">
        <div className="flex gap-2.5 h-[210px]" style={{ minWidth: data.length > 8 ? `${data.length * 44}px` : undefined }}>
          {data.map((d) => {
            const height = (d.count / maxCount) * 100;
            return (
              <div key={d.label} className="flex-1 flex flex-col items-center gap-1">
                <span className="font-body text-xs font-medium text-text shrink-0">{d.count}</span>
                <div className="w-full flex-1 flex items-end border-b border-card-border">
                  <div
                    className="w-full rounded-[3px_3px_0_0]"
                    style={{
                      height: `${height}%`,
                      minHeight: d.count > 0 ? "4px" : "0",
                      backgroundColor: "#1D4A44",
                    }}
                  />
                </div>
                <span className="font-body text-xs text-text-muted shrink-0">{cap(d.label)}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function StackedBarChartSection({ title, data, colors }: { title: string; data: CountRow[]; colors: Record<string, string> }) {
  const total = data.reduce((sum, d) => sum + d.count, 0);

  return (
    <div className={cardClass}>
      <h3 className={titleClass}>{title}</h3>
      <div className="w-full h-[26px] rounded-full overflow-hidden flex mb-3.5">
        {data.map((d) => (
          <div
            key={d.label}
            style={{
              flex: d.count,
              backgroundColor: colors[d.label] ?? "#8B7B63",
            }}
          />
        ))}
      </div>
      <div className="flex flex-col">
        {data.map((d) => (
          <div key={d.label} className="flex items-center justify-between py-2.5 border-b border-dashed border-card-border last:border-b-0">
            <span className="flex items-center gap-2 font-body text-sm text-text">
              <i
                className="w-2.5 h-2.5 rounded-full inline-block"
                style={{ backgroundColor: colors[d.label] ?? "#8B7B63" }}
              />
              {cap(d.label)}
            </span>
            <b className="font-body text-sm font-medium text-text">{d.count}</b>
          </div>
        ))}
      </div>
    </div>
  );
}

export { RATING_COLORS, TYPE_COLORS, FORMAT_COLORS, FICTION_COLORS, GENDER_COLORS, STATUS_COLORS };

export function HorizontalBarChartSection({
  title,
  data,
  color,
}: {
  title: string;
  data: CountRow[];
  color?: string;
}) {
  const maxCount = Math.max(...data.map((d) => d.count), 1);
  const barColor = color ?? "#1D4A44";

  return (
    <div className={cardClass}>
      <h3 className={titleClass}>{title}</h3>
      <div className="flex flex-col gap-2.5">
        {data.map((d) => {
          const width = (d.count / maxCount) * 100;
          return (
            <div key={d.label} className="flex items-center gap-3 font-body text-[13px] text-text">
              <span className="w-[120px] text-right text-text-muted shrink-0 truncate">
                {cap(d.label)}
              </span>
              <span className="flex-1 h-2.5 bg-highlight rounded-full overflow-hidden">
                <b className="block h-full rounded-full" style={{ width: `${width}%`, backgroundColor: barColor }} />
              </span>
              <span className="w-7 font-medium">{d.count}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
