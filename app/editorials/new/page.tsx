import { getCountrys } from "@/services/countrys";
import EditorialForm from "@/components/EditorialForm";

export default async function NewEditorialPage() {
  const countrys = await getCountrys();

  return (
    <main className="px-6 md:px-12 lg:px-20 xl:px-32 2xl:px-48 pt-11 pb-16">
      <h1 className="text-2xl font-bold mb-8">Nueva editorial</h1>
      <EditorialForm countrys={countrys} />
    </main>
  );
}
