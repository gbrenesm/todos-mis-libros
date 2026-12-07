"use client";

import { useState } from "react";
import { createAuthorAction } from "@/app/authors/new/actions";
import type { Country } from "@/types/country";

type AuthorFormProps = {
  countrys: Country[];
  returnTo?: string;
};

const labelClass = "font-mono text-[11px] uppercase tracking-widest text-text-muted";
const inputClass = "font-body text-sm text-text bg-background border border-card-border rounded-lg px-4 py-2.5 w-full";
const selectClass = "font-body text-sm text-text bg-background border border-card-border rounded-lg px-4 pr-10 py-2.5 w-full";
const btnPrimary = "bg-primary text-primary-light rounded-lg px-[22px] py-[13px] text-sm font-medium font-body hover:opacity-90 transition-opacity";

export default function AuthorForm({ countrys, returnTo }: AuthorFormProps) {
  const [selectedCountries, setSelectedCountries] = useState<number[]>([]);

  return (
    <form
      action={async (formData) => {
        for (const cid of selectedCountries) {
          formData.append("country_ids", String(cid));
        }
        await createAuthorAction(formData);
      }}
      className="flex flex-col gap-5 bg-card border border-card-border rounded-xl p-7 shadow-[0_2px_0_var(--color-card-shadow),0_8px_18px_rgba(92,74,42,0.10)]"
    >
      {returnTo && <input type="hidden" name="returnTo" value={returnTo} />}
      <div className="flex flex-col gap-1">
        <label htmlFor="name" className={labelClass}>Nombre *</label>
        <input type="text" id="name" name="name" required className={inputClass} />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="lastname" className={labelClass}>Apellido</label>
        <input type="text" id="lastname" name="lastname" className={inputClass} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-1">
          <label htmlFor="birthday" className={labelClass}>Año de nacimiento</label>
          <input type="number" id="birthday" name="birthday" className={inputClass} />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="death" className={labelClass}>Año de defunción</label>
          <input type="number" id="death" name="death" className={inputClass} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <label className={labelClass}>Países *</label>
          <div className="flex flex-wrap gap-2">
            {selectedCountries.map((cid) => {
              const country = countrys.find((c) => c.id === cid);
              return (
                <span key={cid} className="font-mono text-xs text-tag-text bg-terracotta px-3.5 py-1.5 rounded-full flex items-center gap-1.5">
                  {country?.name}
                  <button
                    type="button"
                    onClick={() => setSelectedCountries(selectedCountries.filter((id) => id !== cid))}
                    className="hover:opacity-70"
                  >
                    ×
                  </button>
                </span>
              );
            })}
          </div>
          <select
            onChange={(e) => {
              const val = Number(e.target.value);
              if (val && !selectedCountries.includes(val)) {
                setSelectedCountries([...selectedCountries, val]);
              }
              e.target.value = "";
            }}
            className={selectClass}
          >
            <option value="">Agregar país...</option>
            {countrys
              .filter((c) => !selectedCountries.includes(c.id))
              .map((country) => (
                <option key={country.id} value={country.id}>
                  {country.name}
                </option>
              ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="city" className={labelClass}>Ciudad</label>
          <input type="text" id="city" name="city" className={inputClass} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-1">
          <label htmlFor="gender" className={labelClass}>Género</label>
          <select id="gender" name="gender" defaultValue="no definido" className={selectClass}>
            <option value="hombre">Hombre</option>
            <option value="mujer">Mujer</option>
            <option value="no definido">No definido</option>
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="nobel_prize" className={labelClass}>Premio Nobel (año)</label>
          <input type="number" id="nobel_prize" name="nobel_prize" className={inputClass} />
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="photo" className={labelClass}>Foto (URL)</label>
        <input type="url" id="photo" name="photo" className={inputClass} />
      </div>

      <button
        type="submit"
        disabled={selectedCountries.length === 0}
        className={btnPrimary + " mt-2 self-start disabled:opacity-40 disabled:cursor-not-allowed"}
      >
        Guardar autor
      </button>
    </form>
  );
}
