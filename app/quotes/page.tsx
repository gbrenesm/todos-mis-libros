import { getAllQuotes } from "@/services/quotes";
import QuotesList from "@/components/QuotesList";

export default async function QuotesPage() {
  const quotes = await getAllQuotes();

  const books = [...new Map(quotes.map((q) => [q.book_id, q.book_name])).entries()].map(
    ([id, name]) => ({ id, name })
  );
  books.sort((a, b) => a.name.localeCompare(b.name));

  const authors = [...new Map(quotes.filter((q) => q.author_name).map((q) => [q.author_id ?? q.author_name, q.author_name])).entries()].map(
    ([id, name]) => ({ id: id!, name })
  );
  authors.sort((a, b) => a.name.localeCompare(b.name));

  return (
    <main className="px-4 md:px-12 lg:px-20 xl:px-32 2xl:px-48 pt-8 md:pt-11 pb-16">
      <header className="mb-7">
        <p className="font-mono text-[11px] uppercase tracking-widest text-text-muted mb-2">
          Cuaderno de todas las lecturas · {quotes.length} citas
        </p>
        <h1 className="font-heading text-[32px] md:text-[40px] leading-[1.1] text-text">Citas</h1>
      </header>

      <QuotesList quotes={quotes} books={books} authors={authors} />
    </main>
  );
}
