"use client";

import { useState } from "react";
import Link from "next/link";
import { updateBookAction, deleteBookAction } from "@/app/books/[id]/actions";

type BookDetailData = {
  id: string;
  name: string;
  year: number;
  read_date: string[] | null;
  status: string;
  rating: string;
  format: string;
  reading_times: number;
  purchased_date: number | null;
  fiction: boolean;
  in_library: boolean;
  book_type: string;
  purchased_from: string | null;
  cover: string | null;
  editorial: string;
  authors: string;
  author_id: string | null;
  tags: string | null;
};

type TagOption = { id: string; name: string };

const ratingColors: Record<string, string> = {
  preferido: "#A8553B",
  excelente: "#2A6F6B",
  "muy bueno": "#1D4A44",
  bueno: "#C4965A",
  normal: "#C8755A",
  "más o menos": "#8B7B63",
  malo: "#2C1A0E",
};

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

const labelClass = "font-mono text-[11px] uppercase tracking-widest text-text-muted";
const inputClass = "font-body text-sm text-text bg-background border border-card-border rounded-lg px-4 py-2";
const selectInputClass = "font-body text-sm text-text bg-background border border-card-border rounded-lg px-4 pr-10 py-2";

export default function BookDetail({ book, allTags, canEdit = false }: { book: BookDetailData; allTags: TagOption[]; canEdit?: boolean }) {
  const [editing, setEditing] = useState(false);
  const [selectedTags, setSelectedTags] = useState<string[]>(
    book.tags ? book.tags.split(", ") : []
  );

  if (editing) {
    return (
      <div className="flex-1 bg-card border border-card-border rounded-lg p-5 md:p-7 shadow-[0_2px_0_var(--color-card-shadow),0_8px_18px_rgba(92,74,42,0.10)]">
        <form
          action={async (formData) => {
            formData.set("tags", selectedTags.join(", "));
            await updateBookAction(formData);
            setEditing(false);
          }}
          className="flex flex-col gap-4"
        >
          <input type="hidden" name="id" value={book.id} />

          <div className="pb-4 border-b-2 border-terracotta-light">
            <input
              type="text"
              name="name"
              defaultValue={book.name}
              required
              className={`${inputClass} w-full font-heading text-2xl`}
            />
            <p className="font-handwritten text-[22px] md:text-[26px] text-brown mt-1">{book.authors}</p>
            <div className="flex gap-2 mt-3">
              <button type="submit" className="flex-1 md:flex-none bg-primary text-primary-light rounded-lg px-3.5 py-2.5 text-[13px] font-medium font-body">
                Guardar
              </button>
              <button type="button" onClick={() => setEditing(false)} className="flex-1 md:flex-none border border-card-border rounded-lg px-3.5 py-2.5 text-[13px] font-medium font-body">
                Cancelar
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-x-10">
            <EditField label="Primera edición" name="year" type="number" defaultValue={String(book.year)} />
            <EditField label="Año de compra" name="purchased_date" type="number" defaultValue={book.purchased_date ? String(book.purchased_date) : ""} />
            <EditSelect label="Estado" name="status" defaultValue={book.status} options={[
              { value: "por leer", label: "Por leer" },
              { value: "leyendo", label: "Leyendo" },
              { value: "leído", label: "Leído" },
            ]} />
            <EditSelect label="Calificación" name="rating" defaultValue={book.rating} options={[
              { value: "preferido", label: "Preferido" },
              { value: "excelente", label: "Excelente" },
              { value: "muy bueno", label: "Muy bueno" },
              { value: "bueno", label: "Bueno" },
              { value: "normal", label: "Normal" },
              { value: "más o menos", label: "Más o menos" },
              { value: "malo", label: "Malo" },
            ]} />
            <EditSelect label="Formato" name="format" defaultValue={book.format} options={[
              { value: "físico", label: "Físico" },
              { value: "digital", label: "Digital" },
              { value: "audiolibro", label: "Audiolibro" },
            ]} />
            <EditField label="Veces leído" name="reading_times" type="number" defaultValue={String(book.reading_times)} />
            <EditSelect label="Ficción" name="fiction" defaultValue={String(book.fiction)} options={[
              { value: "true", label: "Sí" },
              { value: "false", label: "No" },
            ]} />
            <EditSelect label="En biblioteca" name="in_library" defaultValue={String(book.in_library)} options={[
              { value: "true", label: "Sí" },
              { value: "false", label: "No" },
            ]} />
            <EditSelect label="Tipo de libro" name="book_type" defaultValue={book.book_type} options={[
              { value: "novela", label: "Novela" },
              { value: "cuentos", label: "Cuentos" },
              { value: "ensayo", label: "Ensayo" },
              { value: "poesía", label: "Poesía" },
            ]} />
            <EditField label="Comprado en o regalado por" name="purchased_from" type="text" defaultValue={book.purchased_from || ""} />
            <div className="col-span-2 py-3 border-b border-dashed border-card-border">
              <p className={labelClass}>Fechas de lectura</p>
              <input
                type="text"
                name="read_date"
                defaultValue={book.read_date ? book.read_date.join(", ") : ""}
                placeholder="2023-06, 2025-01"
                className={`${inputClass} w-full mt-1`}
              />
            </div>
            <div className="col-span-2 py-3 border-b border-dashed border-card-border">
              <p className={labelClass}>Portada (URL)</p>
              <input
                type="url"
                name="cover"
                defaultValue={book.cover || ""}
                className={`${inputClass} w-full mt-1`}
              />
            </div>
          </div>

          {/* Tags */}
          <div className="mt-2">
            <p className={labelClass + " mb-2"}>Etiquetas</p>
            <div className="flex flex-wrap gap-2 mb-2">
              {selectedTags.map((tag) => (
                <span key={tag} className="font-mono text-xs text-tag-text bg-terracotta px-3.5 py-1.5 rounded-full flex items-center gap-1.5">
                  {tag}
                  <button type="button" onClick={() => setSelectedTags(selectedTags.filter((t) => t !== tag))} className="hover:opacity-70">×</button>
                </span>
              ))}
            </div>
            <select
              onChange={(e) => {
                const val = e.target.value;
                if (val && !selectedTags.includes(val)) setSelectedTags([...selectedTags, val]);
                e.target.value = "";
              }}
              className={selectInputClass}
            >
              <option value="">Agregar etiqueta...</option>
              {allTags.filter((t) => !selectedTags.includes(t.name)).map((t) => (
                <option key={t.id} value={t.name}>{t.name}</option>
              ))}
            </select>
          </div>
        </form>

        <div className="mt-6 pt-4 border-t border-dashed border-card-border">
          <form action={deleteBookAction}>
            <input type="hidden" name="id" value={book.id} />
            <button
              type="submit"
              onClick={(e) => { if (!confirm("¿Estás seguro de que quieres eliminar este libro?")) e.preventDefault(); }}
              className="text-red-600 text-sm font-medium font-body hover:text-red-800 transition-colors"
            >
              Eliminar libro
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 relative bg-card border border-card-border rounded-lg px-5 pt-5 pb-6 md:px-9 md:pt-7 md:pb-9 shadow-[0_2px_0_var(--color-card-shadow),0_8px_18px_rgba(92,74,42,0.10)]">
      {/* Header */}
      <div className="pb-4 border-b-2 border-terracotta-light">
        <div className="flex justify-between items-start gap-4">
          <div>
            <h1 className="font-heading text-[28px] md:text-[34px] leading-[1.15] text-text">{book.name}</h1>
            {book.author_id ? (
              <Link href={`/authors/${book.author_id}`} className="font-handwritten text-[22px] md:text-[26px] text-brown hover:opacity-80 transition-opacity">
                {book.authors}
              </Link>
            ) : (
              <p className="font-handwritten text-[22px] md:text-[26px] text-brown">{book.authors}</p>
            )}
          </div>
          {canEdit && (
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="hidden md:block shrink-0 bg-primary text-primary-light rounded-lg px-3.5 py-2.5 text-[13px] font-medium font-body hover:opacity-90 transition-opacity"
            >
              Editar ficha
            </button>
          )}
        </div>
        {canEdit && (
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="md:hidden w-full mt-3 bg-primary text-primary-light rounded-lg px-3.5 py-2.5 text-[13px] font-medium font-body hover:opacity-90 transition-opacity"
          >
            Editar ficha
          </button>
        )}
      </div>

      {/* Fields grid */}
      <div className="grid grid-cols-2 gap-x-10">
        <DetailField label="Editorial" value={book.editorial} />
        <DetailField label="Primera edición" value={String(book.year)} />
        <DetailField label="Estado" value={book.status} />
        {book.status !== "por leer" && <DetailField label="Calificación" value={book.rating} dotColor={ratingColors[book.rating]} />}
        <DetailField label="Formato" value={book.format} />
        {book.status !== "por leer" && <DetailField label="Veces leído" value={String(book.reading_times)} />}
        <DetailField label="Ficción" value={book.fiction ? "Sí" : "No"} />
        <DetailField label="En biblioteca" value={book.in_library ? "Sí" : "No"} />
        <DetailField label="Tipo de libro" value={book.book_type} />
        {book.purchased_date && <DetailField label="Año de compra" value={String(book.purchased_date)} />}
        {book.purchased_from && <DetailField label="Comprado en o regalado por" value={book.purchased_from} />}
        {book.read_date && book.read_date.length > 0 && (
          <DetailField label="Fechas de lectura" value={book.read_date.join(", ")} />
        )}
      </div>

      {/* Tags */}
      {book.tags && (
        <div className="flex flex-wrap gap-2 mt-[22px]">
          {book.tags.split(", ").map((tag) => (
            <span key={tag} className="font-mono text-xs text-tag-text bg-terracotta px-3.5 py-1.5 rounded-full">
              {tag}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function DetailField({ label, value, dotColor }: { label: string; value: string; dotColor?: string }) {
  return (
    <div className="py-3 border-b border-dashed border-card-border">
      <p className={`font-mono text-[11px] uppercase tracking-widest text-text-muted`}>{label}</p>
      <p className="font-body text-[15px] text-text mt-0.5 flex items-center gap-1.5">
        {dotColor && <i className="w-[9px] h-[9px] rounded-full inline-block shrink-0" style={{ background: dotColor }} />}
        {capitalize(value)}
      </p>
    </div>
  );
}

function EditField({ label, name, type, defaultValue, placeholder }: {
  label: string; name: string; type: string; defaultValue: string; placeholder?: string;
}) {
  return (
    <div className="py-3 border-b border-dashed border-card-border">
      <label htmlFor={name} className="font-mono text-[11px] uppercase tracking-widest text-text-muted">{label}</label>
      <input type={type} id={name} name={name} defaultValue={defaultValue} placeholder={placeholder} className={`${inputClass} w-full mt-1`} />
    </div>
  );
}

function EditSelect({ label, name, defaultValue, options }: {
  label: string; name: string; defaultValue: string; options: { value: string; label: string }[];
}) {
  return (
    <div className="py-3 border-b border-dashed border-card-border">
      <label htmlFor={name} className="font-mono text-[11px] uppercase tracking-widest text-text-muted">{label}</label>
      <select id={name} name={name} defaultValue={defaultValue} className={`${selectInputClass} w-full mt-1`}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}
