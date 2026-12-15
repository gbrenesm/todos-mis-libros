import { redirect } from "next/navigation";
import { getCountrys } from "@/services/countrys";
import { isAdmin } from "@/lib/auth";
import EditorialForm from "@/components/EditorialForm";

export default async function NewEditorialPage() {
  if (!(await isAdmin())) redirect("/editorials");
  const countrys = await getCountrys();

  return (
    <main className="px-4 md:px-12 lg:px-20 xl:px-32 2xl:px-48 pt-8 md:pt-11 pb-16">
      <h1 className="font-heading text-2xl text-primary mb-8">Nueva editorial</h1>
      <EditorialForm countrys={countrys} />
    </main>
  );
}
