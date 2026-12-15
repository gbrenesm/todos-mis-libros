import { redirect } from "next/navigation";
import { getCountrys } from "@/services/countrys";
import { isAdmin } from "@/lib/auth";
import AuthorForm from "@/components/AuthorForm";

type Props = {
  searchParams: Promise<{ returnTo?: string }>;
};

export default async function NewAuthorPage({ searchParams }: Props) {
  if (!(await isAdmin())) redirect("/authors");
  const countrys = await getCountrys();
  const { returnTo } = await searchParams;

  return (
    <main className="px-4 md:px-12 lg:px-20 xl:px-32 2xl:px-48 pt-8 md:pt-11 pb-16">
      <h1 className="font-heading text-2xl text-primary mb-8">Nuevo autor</h1>
      <AuthorForm countrys={countrys} returnTo={returnTo} />
    </main>
  );
}
