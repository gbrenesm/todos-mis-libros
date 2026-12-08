import { getBooks } from "@/services/books";
import { isAdmin } from "@/lib/auth";
import BooksGrid from "@/components/BooksGrid";

export default async function Home() {
  const [books, admin] = await Promise.all([getBooks(), isAdmin()]);
  const readBooks = books.filter((b) => b.status !== "por leer");
  const readTotal = readBooks.length;
  const readThisYear = readBooks.filter((b) => b.read_date?.some((d) => d.startsWith(String(new Date().getFullYear())))).length;
  const favorites = readBooks.filter((b) => b.rating === "preferido").length;

  return (
    <main className="px-6 md:px-12 lg:px-20 xl:px-32 2xl:px-48 pt-11 pb-16">
      <header className="flex items-end justify-between mb-7">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-widest text-text-muted mb-2">
            Registro general
          </p>
          <h1 className="font-heading text-[40px] leading-[1.1] text-text">
            Mi biblioteca
          </h1>
        </div>
        {admin && (
          <a
            href="/books/new"
            className="bg-primary text-primary-light rounded-lg px-[22px] py-[13px] text-sm font-medium font-body hover:opacity-90 transition-opacity"
          >
            + Nuevo libro
          </a>
        )}
      </header>

      <BooksGrid books={books} readTotal={readTotal} readThisYear={readThisYear} favorites={favorites} />
    </main>
  );
}
