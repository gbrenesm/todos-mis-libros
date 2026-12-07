"use server";

import { redirect } from "next/navigation";
import { createEditorial } from "@/services/editorials";
import { requireAuth } from "@/lib/auth";

export async function createEditorialAction(formData: FormData) {
  await requireAuth();
  await createEditorial(
    formData.get("name") as string,
    Number(formData.get("country_id")),
  );

  redirect("/editorials/new");
}
