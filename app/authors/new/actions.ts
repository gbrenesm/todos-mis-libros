"use server";

import { redirect } from "next/navigation";
import { createAuthor } from "@/services/authors";
import { requireAuth } from "@/lib/auth";

export async function createAuthorAction(formData: FormData) {
  await requireAuth();
  const countryIdsRaw = formData.getAll("country_ids") as string[];
  const countryIds = countryIdsRaw.length > 0
    ? countryIdsRaw.map(Number).filter((n) => !isNaN(n) && n > 0)
    : [Number(formData.get("country_id"))].filter((n) => !isNaN(n) && n > 0);

  await createAuthor({
    name: formData.get("name") as string,
    lastname: (formData.get("lastname") as string) || null,
    birthday: formData.get("birthday") ? Number(formData.get("birthday")) : null,
    death: formData.get("death") ? Number(formData.get("death")) : null,
    gender: (formData.get("gender") as "mujer" | "hombre" | "no definido") || "no definido",
    nobel_prize: formData.get("nobel_prize") ? Number(formData.get("nobel_prize")) : null,
    photo: (formData.get("photo") as string) || null,
    city: (formData.get("city") as string) || null,
    country_ids: countryIds,
  });

  const returnTo = formData.get("returnTo") as string | null;
  redirect(returnTo || "/authors");
}
