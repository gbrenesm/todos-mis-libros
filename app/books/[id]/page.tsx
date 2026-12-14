import { notFound } from "next/navigation";
import Link from "next/link";
import { getBookById } from "@/services/books";
import { getQuotesByBookId } from "@/services/quotes";
import { getStorysByBookId } from "@/services/storys";
import { getTags } from "@/services/tags";
import { isAdmin } from "@/lib/auth";
import BookDetail from "@/components/BookDetail";
import QuoteSection from "@/components/QuoteSection";
import StorySection from "@/components/StorySection";

type Props = {
  params: Promise<{ id: string }>;
};

const coverColors = [
  "#1D4A44", "#A8553B", "#2C1A0E", "#2A6F6B",
  "#C8755A", "#9F4A54", "#8B5E3C", "#3D3A36",
];

function hashCode(str: string) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash + str.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

export default async function BookDetailPage({ params }: Props) {
  const { id } = await params;
  const book = await getBookById(id);

  if (!book) notFound();

  const [quotes, storys, allTags, admin] = await Promise.all([
    getQuotesByBookId(id),
    book.book_type === "cuentos" ? getStorysByBookId(id) : Promise.resolve([]),
    getTags(),
    isAdmin(),
  ]);

  const coverColor = coverColors[hashCode(book.name) % coverColors.length];

  return (
    <main className="px-4 md:px-12 lg:px-20 xl:px-32 2xl:px-48 pt-8 md:pt-11 pb-16">
      {/* Breadcrumb */}
      <Link
        href="/"
        className="font-mono text-[11px] uppercase tracking-widest text-text-muted hover:text-primary transition-colors mb-5 inline-block"
      >
        ← Mi biblioteca
      </Link>

      {/* Cover + Detail card */}
      <div className="flex flex-col items-center md:flex-row md:items-start gap-6 md:gap-10 mb-12">
        {/* Cover */}
        {book.cover ? (
          <div className="w-[180px] h-[270px] md:w-[260px] md:h-[390px] shrink-0 rounded-[4px_10px_10px_4px] border-l-[10px] border-black/25 shadow-[0_10px_24px_rgba(92,74,42,0.25)] overflow-hidden">
            <img src={book.cover} alt={book.name} className="w-full h-full object-cover" />
          </div>
        ) : (
          <div
            className="w-[180px] h-[270px] md:w-[260px] md:h-[390px] shrink-0 rounded-[4px_10px_10px_4px] border-l-[10px] border-black/25 flex items-end p-4 md:p-6 shadow-[0_10px_24px_rgba(92,74,42,0.25)]"
            style={{ background: coverColor }}
          >
            <span className="font-heading text-xl md:text-2xl leading-[1.2] text-[#FBF6EC]">
              {book.name}
            </span>
          </div>
        )}

        {/* Detail card */}
        <BookDetail book={book} allTags={allTags} canEdit={admin} />
      </div>

      <QuoteSection bookId={id} quotes={quotes} canEdit={admin} />

      {book.book_type === "cuentos" && (
        <div className="mt-12">
          <StorySection bookId={id} storys={storys} canEdit={admin} />
        </div>
      )}
    </main>
  );
}
