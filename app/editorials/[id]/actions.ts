"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { updateEditorial, deleteEditorial } from "@/services/editorials";
import { requireAuth } from "@/lib/auth";

export async function updateEditorialAction(formData: FormData) {
  await requireAuth();
  const id = formData.get("id") as string;
  await updateEditorial(
    id,
    formData.get("name") as string,
    Number(formData.get("country_id")),
  );
  revalidatePath(`/editorials/${id}`);
}

export async function deleteEditorialAction(formData: FormData) {
  await requireAuth();
  const id = formData.get("id") as string;
  await deleteEditorial(id);
  redirect("/editorials");
}
