import { notFound } from "next/navigation";
import { getEditorialWithCountryId } from "@/services/editorials";
import { getBooksByEditorialId } from "@/services/books";
import { getCountrys } from "@/services/countrys";
import { isAdmin } from "@/lib/auth";
import EditorialDetail from "@/components/EditorialDetail";
import BookCard from "@/components/BookCard";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function EditorialDetailPage({ params }: Props) {
  const { id } = await params;
  const editorial = await getEditorialWithCountryId(id);

  if (!editorial) notFound();

  const [books, countrys, admin] = await Promise.all([
    getBooksByEditorialId(id),
    getCountrys(),
    isAdmin(),
  ]);

  return (
    <main className="px-4 md:px-12 lg:px-20 xl:px-32 2xl:px-48 pt-8 md:pt-11 pb-16">
      <div className="mb-8">
        <EditorialDetail editorial={editorial} countrys={countrys} canEdit={admin} />
      </div>

      <section>
        <h2 className="font-heading text-lg text-primary mb-6">
          Libros ({books.length})
        </h2>

        {books.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6">
            {books.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        ) : (
          <p className="text-text-muted text-sm font-body">No hay libros de esta editorial aún.</p>
        )}
      </section>
    </main>
  );
}
