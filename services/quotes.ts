import sql from "@/lib/db";
import type { Quote } from "@/types/quote";

export type QuoteWithBook = Quote & {
  book_name: string;
  author_name: string;
  author_id: string | null;
  book_format: string;
};

export async function getQuotesByBookId(bookId: string) {
  return await sql<Quote[]>`
    SELECT id, quote, pages, libreta, book_id
    FROM quotes
    WHERE book_id = ${bookId} AND deleted_at IS NULL
    ORDER BY created_at ASC
  `;
}

export async function getAllQuotes() {
  return await sql<QuoteWithBook[]>`
    SELECT
      q.id, q.quote, q.pages, q.libreta, q.book_id,
      b.name AS book_name,
      COALESCE(CONCAT(a.name, ' ', COALESCE(a.lastname, '')), '') AS author_name,
      MIN(a.id::text) AS author_id,
      b.format AS book_format
    FROM quotes q
    JOIN books b ON b.id = q.book_id AND b.deleted_at IS NULL
    LEFT JOIN book_authors ba ON ba.book_id = b.id
    LEFT JOIN authors a ON a.id = ba.author_id AND a.deleted_at IS NULL
    WHERE q.deleted_at IS NULL
    GROUP BY q.id, b.name, a.name, a.lastname, b.format
  `;
}

export async function createQuote(bookId: string, quote: string, pages: string | null, libreta: boolean) {
  await sql`
    INSERT INTO quotes (book_id, quote, pages, libreta)
    VALUES (${bookId}, ${quote}, ${pages}, ${libreta})
  `;
}

export async function updateQuote(id: string, quote: string, pages: string | null, libreta: boolean) {
  await sql`
    UPDATE quotes SET
      quote = ${quote},
      pages = ${pages},
      libreta = ${libreta},
      updated_at = NOW()
    WHERE id = ${id}
  `;
}
