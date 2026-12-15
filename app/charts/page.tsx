import {
  getBooksByReadYear,
  getBooksByRating,
  getBooksByCountry,
  getBooksByTag,
  getBooksByType,
  getBooksByFormat,
  getBooksByAuthor,
  getBooksByFiction,
  getBooksByDecade,
  getBooksByAuthorGender,
  getBooksByEditorial,
  getBooksByStatus,
  getChartsSummary,
} from "@/services/charts";
import { getBooks } from "@/services/books";
import { BarChartSection, StackedBarChartSection, HorizontalBarChartSection, RATING_COLORS, TYPE_COLORS, FORMAT_COLORS, FICTION_COLORS, GENDER_COLORS, STATUS_COLORS } from "@/components/Charts";
import ChartExplorer from "@/components/ChartExplorer";

export default async function ChartsPage() {
  const [byYear, byRating, byCountry, byTag, byType, byFormat, byAuthor, byFiction, byDecade, byGender, byEditorial, byStatus, summary, allBooks] = await Promise.all([
    getBooksByReadYear(),
    getBooksByRating(),
    getBooksByCountry(),
    getBooksByTag(),
    getBooksByType(),
    getBooksByFormat(),
    getBooksByAuthor(),
    getBooksByFiction(),
    getBooksByDecade(),
    getBooksByAuthorGender(),
    getBooksByEditorial(),
    getBooksByStatus(),
    getChartsSummary(),
    getBooks(),
  ]);

  const labelClass = "font-mono text-[11px] uppercase tracking-widest text-text-muted";

  return (
    <main className="px-4 md:px-12 lg:px-20 xl:px-32 2xl:px-48 pt-8 md:pt-11 pb-16">
      <p className={labelClass + " mb-2"}>Estadísticas de lectura</p>
      <h1 className="font-heading text-[32px] md:text-[40px] leading-[1.1] text-text mb-8">Gráficos</h1>

      {/* Stats strip */}
      <div className="flex bg-card border border-card-border rounded-xl mb-8">
        <div className="flex-1 px-3 py-2.5 md:px-5 md:py-4 border-r border-dashed border-card-border">
          <p className={labelClass}>En biblioteca</p>
          <p className="font-heading text-2xl md:text-[34px] leading-[1.1] text-text mt-1">{summary.totalBooks}</p>
        </div>
        <div className="flex-1 px-3 py-2.5 md:px-5 md:py-4 border-r border-dashed border-card-border">
          <p className={labelClass}>Lecturas totales</p>
          <p className="font-heading text-2xl md:text-[34px] leading-[1.1] text-text mt-1">{summary.totalReadings}</p>
        </div>
        <div className="flex-1 px-3 py-2.5 md:px-5 md:py-4">
          <p className={labelClass}>Autorxs</p>
          <p className="font-heading text-2xl md:text-[34px] leading-[1.1] text-text mt-1">{summary.totalAuthors}</p>
        </div>
      </div>

      <div className="mb-7">
        <ChartExplorer books={allBooks} />
      </div>

      <div className="mb-7">
        <BarChartSection title="Libros por año de lectura" data={byYear} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-7">
        <HorizontalBarChartSection title="Libros por etiqueta" data={byTag} color="#A8553B" />
        <HorizontalBarChartSection title="Libros por país" data={byCountry} color="#1D4A44" />
        <StackedBarChartSection title="Libros por calificación" data={byRating} colors={RATING_COLORS} />
        <StackedBarChartSection title="Ficción vs no ficción" data={byFiction} colors={FICTION_COLORS} />
        <StackedBarChartSection title="Libros por tipo" data={byType} colors={TYPE_COLORS} />
        <StackedBarChartSection title="Libros por formato" data={byFormat} colors={FORMAT_COLORS} />
        
        <HorizontalBarChartSection title="Libros por autor" data={byAuthor} color="#8B5E3C" />
        <HorizontalBarChartSection title="Libros por editorial" data={byEditorial} color="#1D4A44" />
        <BarChartSection title="Libros por década de edición" data={byDecade} />
        <StackedBarChartSection title="Libros por género del autor" data={byGender} colors={GENDER_COLORS} />
        <StackedBarChartSection title="Leídos vs por leer" data={byStatus} colors={STATUS_COLORS} />
      </div>
    </main>
  );
}
