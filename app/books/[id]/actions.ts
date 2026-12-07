"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createQuote, updateQuote } from "@/services/quotes";
import { createStory, updateStory } from "@/services/storys";
import { updateBook, deleteBook } from "@/services/books";
import { updateBookTags } from "@/services/tags";
import { requireAuth } from "@/lib/auth";

export async function createQuoteAction(formData: FormData) {
  await requireAuth();
  const bookId = formData.get("book_id") as string;
  const quote = formData.get("quote") as string;
  const pages = (formData.get("pages") as string) || null;
  const libreta = formData.get("libreta") === "true";

  await createQuote(bookId, quote, pages, libreta);
  revalidatePath(`/books/${bookId}`);
}

export async function updateBookAction(formData: FormData) {
  await requireAuth();
  const id = formData.get("id") as string;
  const readDateRaw = formData.get("read_date") as string;
  const readDate = readDateRaw
    ? readDateRaw.split(",").map((d) => d.trim()).filter(Boolean)
    : [];

  await updateBook({
    id,
    name: formData.get("name") as string,
    year: Number(formData.get("year")),
    status: formData.get("status") as string,
    rating: formData.get("rating") as string,
    format: formData.get("format") as string,
    reading_times: Number(formData.get("reading_times")) || 0,
    purchased_date: formData.get("purchased_date") ? Number(formData.get("purchased_date")) : null,
    fiction: formData.get("fiction") === "true",
    in_library: formData.get("in_library") !== "false",
    book_type: (formData.get("book_type") as string) || "ensayo",
    purchased_from: (formData.get("purchased_from") as string) || null,
    cover: (formData.get("cover") as string) || null,
    read_date: readDate,
  });

  const tagsRaw = formData.get("tags") as string;
  const tagNames = tagsRaw ? tagsRaw.split(", ").filter(Boolean) : [];
  await updateBookTags(id, tagNames);

  revalidatePath(`/books/${id}`);
}

export async function updateQuoteAction(formData: FormData) {
  await requireAuth();
  const quoteId = formData.get("quote_id") as string;
  const bookId = formData.get("book_id") as string;
  const quote = formData.get("quote") as string;
  const pages = (formData.get("pages") as string) || null;
  const libreta = formData.get("libreta") === "true";

  await updateQuote(quoteId, quote, pages, libreta);
  revalidatePath(`/books/${bookId}`);
}

export async function deleteBookAction(formData: FormData) {
  await requireAuth();
  const id = formData.get("id") as string;
  await deleteBook(id);
  redirect("/");
}

export async function createStoryAction(formData: FormData) {
  await requireAuth();
  const bookId = formData.get("book_id") as string;
  const name = formData.get("name") as string;
  const description = (formData.get("description") as string) || null;
  const rating = (formData.get("rating") as string) || "bueno";

  await createStory(bookId, name, description, rating);
  revalidatePath(`/books/${bookId}`);
}

export async function updateStoryAction(formData: FormData) {
  await requireAuth();
  const storyId = formData.get("story_id") as string;
  const bookId = formData.get("book_id") as string;
  const name = formData.get("name") as string;
  const description = (formData.get("description") as string) || null;
  const rating = (formData.get("rating") as string) || "bueno";

  await updateStory(storyId, name, description, rating);
  revalidatePath(`/books/${bookId}`);
}
