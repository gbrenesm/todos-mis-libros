"use client";

import { createEditorialAction } from "@/app/editorials/new/actions";
import type { Country } from "@/types/country";

type EditorialFormProps = {
  countrys: Country[];
};

const labelClass = "font-mono text-[11px] uppercase tracking-widest text-text-muted";
const inputClass = "font-body text-sm text-text bg-background border border-card-border rounded-lg px-4 py-2.5 w-full";
const selectClass = "font-body text-sm text-text bg-background border border-card-border rounded-lg px-4 pr-10 py-2.5 w-full";
const btnPrimary = "bg-primary text-primary-light rounded-lg px-[22px] py-[13px] text-sm font-medium font-body hover:opacity-90 transition-opacity";

export default function EditorialForm({ countrys }: EditorialFormProps) {
  return (
    <form action={createEditorialAction} className="flex flex-col gap-5 bg-card border border-card-border rounded-xl p-7 shadow-[0_2px_0_var(--color-card-shadow),0_8px_18px_rgba(92,74,42,0.10)]">
      <div className="flex flex-col gap-1">
        <label htmlFor="name" className={labelClass}>Nombre *</label>
        <input type="text" id="name" name="name" required className={inputClass} />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="country_id" className={labelClass}>País *</label>
        <select id="country_id" name="country_id" required className={selectClass}>
          <option value="">Seleccionar</option>
          {countrys.map((country) => (
            <option key={country.id} value={country.id}>
              {country.name}
            </option>
          ))}
        </select>
      </div>

      <button type="submit" className={btnPrimary + " mt-2 self-start"}>
        Guardar editorial
      </button>
    </form>
  );
}
