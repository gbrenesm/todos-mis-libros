import { redirect } from "next/navigation";
import { getAuthors } from "@/services/authors";
import { getEditorials } from "@/services/editorials";
import { getTags } from "@/services/tags";
import { isAdmin } from "@/lib/auth";
import BookForm from "@/components/BookForm";

export default async function NewBookPage() {
  if (!(await isAdmin())) redirect("/");
  const [authors, editorials, tags] = await Promise.all([
    getAuthors(),
    getEditorials(),
    getTags(),
  ]);

  return (
    <main className="px-4 md:px-12 lg:px-20 xl:px-32 2xl:px-48 pt-8 md:pt-11 pb-16">
      <h1 className="font-heading text-2xl text-primary mb-8">Nuevo libro</h1>
      <BookForm editorials={editorials} authors={authors} tags={tags} />
    </main>
  );
}
