import { notFound } from "next/navigation";
import { getAuthorById, getAuthorCountryIds } from "@/services/authors";
import { getBooksByAuthorId } from "@/services/books";
import { getCountrys } from "@/services/countrys";
import { isAdmin } from "@/lib/auth";
import AuthorDetail from "@/components/AuthorDetail";
import BookCard from "@/components/BookCard";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function AuthorDetailPage({ params }: Props) {
  const { id } = await params;
  const [author, countrys] = await Promise.all([
    getAuthorById(id),
    getCountrys(),
  ]);

  if (!author) notFound();

  const [books, countryIds, admin] = await Promise.all([
    getBooksByAuthorId(id),
    getAuthorCountryIds(id),
    isAdmin(),
  ]);

  const fullName = `${author.name} ${author.lastname ?? ""}`.trim();

  return (
    <main className="px-4 md:px-12 lg:px-20 xl:px-32 2xl:px-48 pt-8 md:pt-11 pb-16">
      <div className="flex flex-col items-center md:items-start md:flex-row gap-6 md:gap-10 mb-12">
        <div className="shrink-0">
          {author.photo ? (
            <img
              src={author.photo}
              alt={fullName}
              className="w-28 h-28 md:w-40 md:h-40 object-cover rounded-full border border-card-border"
            />
          ) : (
            <div className="w-28 h-28 md:w-40 md:h-40 bg-card rounded-full border border-card-border flex items-center justify-center">
              <span className="text-text-muted text-sm font-body">Sin foto</span>
            </div>
          )}
        </div>

        <AuthorDetail author={author} countrys={countrys} countryIds={countryIds} canEdit={admin} />
      </div>

      <section>
        <h2 className="font-heading text-lg text-primary mb-6">
          Libros ({books.length})
        </h2>

        {books.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
            {books.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        ) : (
          <p className="text-text-muted text-sm font-body">No hay libros de este autor aún.</p>
        )}
      </section>
    </main>
  );
}
