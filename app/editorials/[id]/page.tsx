import { notFound } from "next/navigation";
import { getEditorialById } from "@/services/editorials";
import { getBooksByEditorialId } from "@/services/books";
import BookCard from "@/components/BookCard";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function EditorialDetailPage({ params }: Props) {
  const { id } = await params;
  const editorial = await getEditorialById(id);

  if (!editorial) notFound();

  const books = await getBooksByEditorialId(id);

  return (
    <main className="px-6 md:px-12 lg:px-20 xl:px-32 2xl:px-48 pt-11 pb-16">
      <div className="mb-8">
        <h1 className="text-2xl font-bold">{editorial.name}</h1>
        <p className="text-sm text-text-muted mt-1">{editorial.country}</p>
      </div>

      <section>
        <h2 className="text-lg font-semibold mb-6">
          Libros ({books.length})
        </h2>

        {books.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
            {books.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        ) : (
          <p className="text-text-muted text-sm">No hay libros de esta editorial aún.</p>
        )}
      </section>
    </main>
  );
}
