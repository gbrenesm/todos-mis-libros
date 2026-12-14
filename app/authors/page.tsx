import { getAuthors } from "@/services/authors";
import { getCountrys } from "@/services/countrys";
import { isAdmin } from "@/lib/auth";
import AuthorsList from "@/components/AuthorsList";
import Link from "next/link";

export default async function AuthorsPage() {
  const [authors, countrys, admin] = await Promise.all([getAuthors(), getCountrys(), isAdmin()]);

  return (
    <main className="px-4 md:px-12 lg:px-20 xl:px-32 2xl:px-48 pt-8 md:pt-11 pb-16">
      <header className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-7">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-widest text-text-muted mb-2">
            Cajón A–Z · {authors.length} fichas
          </p>
          <h1 className="font-heading text-[32px] md:text-[40px] leading-[1.1] text-text">
            Fichero de autorxs
          </h1>
        </div>
        {admin && (
          <Link
            href="/authors/new"
            className="w-full md:w-auto text-center bg-primary text-primary-light rounded-lg px-[22px] py-[13px] text-sm font-medium font-body hover:opacity-90 transition-opacity"
          >
            + Nueva ficha
          </Link>
        )}
      </header>

      <AuthorsList authors={authors} countrys={countrys} />
    </main>
  );
}
