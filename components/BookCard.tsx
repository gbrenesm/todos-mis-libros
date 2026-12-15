import Link from "next/link";
import type { Book } from "@/types/book";

type BookCardProps = {
  book: Book;
};

const coverColors = [
  "#1D4A44", "#A8553B", "#2C1A0E", "#2A6F6B",
  "#C8755A", "#9F4A54", "#8B5E3C", "#3D3A36",
];

const ratingColors: Record<string, string> = {
  preferido: "#A8553B",
  excelente: "#2A6F6B",
  "muy bueno": "#1D4A44",
  bueno: "#C4965A",
  normal: "#C8755A",
  "más o menos": "#8B7B63",
  malo: "#2C1A0E",
};

function hashCode(str: string) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash + str.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

export default function BookCard({ book }: BookCardProps) {
  const color = coverColors[hashCode(book.name) % coverColors.length];

  return (
    <Link
      href={`/books/${book.id}`}
      className="block bg-card border border-card-border rounded-md p-3.5 no-underline shadow-[0_2px_0_var(--color-card-shadow),0_6px_14px_rgba(92,74,42,0.10)] hover:border-primary hover:-translate-y-[3px] transition-all"
    >
      {/* Cover */}
      {book.cover ? (
        <div className="h-[170px] rounded-[3px_6px_6px_3px] border-l-[6px] border-black/25 mb-3 overflow-hidden">
          <img src={book.cover} alt={book.name} className="w-full h-full object-cover" />
        </div>
      ) : (
        <div
          className="h-[170px] rounded-[3px_6px_6px_3px] flex items-end p-3.5 border-l-[6px] border-black/25 mb-3"
          style={{ background: color }}
        >
          <span className="font-heading text-[15px] leading-[1.2] text-[#FBF6EC]">
            {book.name}
          </span>
        </div>
      )}

      {/* Title */}
      <h3 className="font-heading text-base leading-[1.25] text-text min-h-[40px] line-clamp-2">
        {book.name}
      </h3>

      {/* Author */}
      <p className="font-body text-[13px] text-text-muted mt-1 mb-3 line-clamp-1">
        {book.authors}
      </p>

      {/* Footer */}
      <div className="flex items-center justify-between border-t border-dashed border-card-border pt-2.5">
        <span
          className="font-mono text-[11px] text-tag-text px-2.5 py-0.5 rounded-full"
          style={{ background: book.fiction ? "#A8553B" : "#8B5E3C" }}
        >
          {book.fiction ? "Ficción" : "No ficción"}
        </span>
        {book.status !== "por leer" && (
          <span className="flex items-center gap-1.5 font-body text-[13px] font-medium text-text">
            <i
              className="w-[9px] h-[9px] rounded-full inline-block"
              style={{ background: ratingColors[book.rating] ?? "#8B7B63" }}
            />
            {book.rating.charAt(0).toUpperCase() + book.rating.slice(1)}
          </span>
        )}
      </div>
    </Link>
  );
}
