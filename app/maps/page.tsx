import { getAuthorsByCountryAndGender, getAuthorsForMap } from "@/services/authors";
import AuthorsMap from "@/components/AuthorsMap";

export default async function MapsPage() {
  const [data, authorsData] = await Promise.all([
    getAuthorsByCountryAndGender(),
    getAuthorsForMap(),
  ]);

  const womenByCountry = data
    .filter((d) => d.gender === "mujer")
    .map((d) => ({ country: d.country, countryEs: d.country_es, count: d.count }));

  const menByCountry = data
    .filter((d) => d.gender === "hombre")
    .map((d) => ({ country: d.country, countryEs: d.country_es, count: d.count }));

  const womenAuthors = authorsData.filter((a) => a.gender === "mujer");
  const menAuthors = authorsData.filter((a) => a.gender === "hombre");

  return (
    <main className="px-6 md:px-12 lg:px-20 xl:px-32 2xl:px-48 pt-11 pb-16">
      <p className="font-mono text-[11px] uppercase tracking-widest text-text-muted mb-2">
        Atlas de procedencia
      </p>
      <h1 className="font-heading text-[40px] leading-[1.1] text-text mb-8">
        Mapas de autoras, autores y autorxs
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-7">
        <AuthorsMap
          data={womenByCountry}
          title="Autoras"
          color="#9F4A54"
          gradientSteps={["#F2D5D9", "#D4949B", "#B96B74", "#9F4A54", "#6B2A32"]}
          authors={womenAuthors}
        />
        <AuthorsMap
          data={menByCountry}
          title="Autores"
          color="#8B5E3C"
          gradientSteps={["#F5DFC0", "#D9B27C", "#C4965A", "#8B5E3C", "#5C3610"]}
          authors={menAuthors}
        />
      </div>
    </main>
  );
}
