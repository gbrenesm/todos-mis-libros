"use client";

import { useState, useEffect } from "react";
import { createBookAction } from "@/app/books/new/actions";
import type { Editorial } from "@/types/editorial";
import type { Author } from "@/types/author"

type TagOption = { id: string; name: string };

type BookFormProps = {
  editorials: Editorial[];
  authors: Author[];
  tags: TagOption[];
};

const labelClass = "font-mono text-[11px] uppercase tracking-widest text-text-muted";
const inputClass = "font-body text-sm text-text bg-background border border-card-border rounded-lg px-4 py-2.5 w-full";
const selectClass = "font-body text-sm text-text bg-background border border-card-border rounded-lg px-4 pr-10 py-2.5 w-full";
const btnPrimary = "bg-primary text-primary-light rounded-lg px-[22px] py-[13px] text-sm font-medium font-body hover:opacity-90 transition-opacity";

export default function BookForm({ editorials, authors, tags }: BookFormProps) {
  const [selectedAuthors, setSelectedAuthors] = useState<Author[]>([]);
  const [authorSearch, setAuthorSearch] = useState("");
  const [selectedTags, setSelectedTags] = useState<TagOption[]>([]);
  const [tagSearch, setTagSearch] = useState("");
  const [status, setStatus] = useState("leído");
  const isRead = status !== "por leer";

  useEffect(() => {
    const saved = sessionStorage.getItem("bookFormDraft");
    if (saved) {
      sessionStorage.removeItem("bookFormDraft");
      const draft = JSON.parse(saved);
      if (draft.selectedAuthors) setSelectedAuthors(draft.selectedAuthors);
      if (draft.selectedTags) setSelectedTags(draft.selectedTags);
      if (draft.fields) {
        setTimeout(() => {
          const form = document.querySelector("form");
          if (!form) return;
          for (const [name, value] of Object.entries(draft.fields)) {
            const el = form.elements.namedItem(name) as HTMLInputElement | HTMLSelectElement | null;
            if (el && "value" in el) el.value = value as string;
          }
        }, 0);
      }
    }
  }, []);

  function saveFormAndRedirect() {
    const form = document.querySelector("form");
    const fields: Record<string, string> = {};
    if (form) {
      const inputs = form.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>("input, select, textarea");
      inputs.forEach((el) => {
        if (el.name && el.type !== "hidden") fields[el.name] = el.value;
      });
    }
    const draft = { selectedAuthors, selectedTags, fields };
    sessionStorage.setItem("bookFormDraft", JSON.stringify(draft));
    window.location.href = "/authors/new?returnTo=/books/new";
  }

  const filteredAuthors = authors.filter((a) => {
    const fullName = `${a.name} ${a.lastname ?? ""}`.toLowerCase();
    return (
      fullName.includes(authorSearch.toLowerCase()) &&
      !selectedAuthors.some((s) => s.id === a.id)
    );
  });

  function addAuthor(author: Author) {
    setSelectedAuthors([...selectedAuthors, author]);
    setAuthorSearch("");
  }

  function removeAuthor(id: string) {
    setSelectedAuthors(selectedAuthors.filter((a) => a.id !== id));
  }

  function addTag(tag: TagOption) {
    setSelectedTags([...selectedTags, tag]);
    setTagSearch("");
  }

  function addNewTag() {
    if (!tagSearch.trim()) return;
    const newTag = { id: `new:${tagSearch.trim()}`, name: tagSearch.trim() };
    setSelectedTags([...selectedTags, newTag]);
    setTagSearch("");
  }

  function removeTag(id: string) {
    setSelectedTags(selectedTags.filter((t) => t.id !== id));
  }

  return (
    <form action={createBookAction} className="flex flex-col gap-5 bg-card border border-card-border rounded-xl p-7 shadow-[0_2px_0_var(--color-card-shadow),0_8px_18px_rgba(92,74,42,0.10)]">
      <div className="flex flex-col gap-1">
        <label htmlFor="name" className={labelClass}>Título *</label>
        <input type="text" id="name" name="name" required className={inputClass} />
      </div>

      {/* Autor(es) */}
      <div className="flex flex-col gap-1">
        <label className={labelClass}>Autor(es) *</label>

        {selectedAuthors.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-2">
            {selectedAuthors.map((a) => (
              <span key={a.id} className="font-mono text-xs text-tag-text bg-terracotta px-3.5 py-1.5 rounded-full flex items-center gap-1.5">
                {a.name} {a.lastname}
                <button type="button" onClick={() => removeAuthor(a.id)} className="hover:opacity-70">×</button>
              </span>
            ))}
          </div>
        )}

        <div className="relative">
          <input
            type="text"
            value={authorSearch}
            onChange={(e) => setAuthorSearch(e.target.value)}
            placeholder="Buscar autor..."
            className={inputClass}
          />
          {authorSearch && (
            <ul className="absolute z-10 top-full left-0 right-0 mt-1 bg-card border border-card-border rounded-lg max-h-40 overflow-y-auto shadow-[0_6px_14px_rgba(92,74,42,0.15)]">
              {filteredAuthors.map((a) => (
                <li key={a.id}>
                  <button
                    type="button"
                    onClick={() => addAuthor(a)}
                    className="w-full text-left px-4 py-2.5 text-sm font-body text-text hover:bg-highlight transition-colors"
                  >
                    {a.name} {a.lastname}
                  </button>
                </li>
              ))}
              {filteredAuthors.length === 0 && (
                <li>
                  <button
                    type="button"
                    onClick={saveFormAndRedirect}
                    className="w-full text-left px-4 py-2.5 text-sm font-body text-primary font-medium hover:bg-highlight transition-colors"
                  >
                    + Crear "{authorSearch}"
                  </button>
                </li>
              )}
            </ul>
          )}
        </div>

        {selectedAuthors.map((a) => (
          <input key={a.id} type="hidden" name="author_ids" value={a.id} />
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-1">
          <label htmlFor="year" className={labelClass}>Primera edición *</label>
          <input type="number" id="year" name="year" required className={inputClass} />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="editorial_id" className={labelClass}>Editorial *</label>
          <select id="editorial_id" name="editorial_id" required className={selectClass}>
            <option value="">Seleccionar</option>
            {editorials.map((e) => (
              <option key={e.id} value={e.id}>{e.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div className={`grid gap-4 ${isRead ? "grid-cols-3" : "grid-cols-2"}`}>
        <div className="flex flex-col gap-1">
          <label htmlFor="status" className={labelClass}>Estado</label>
          <select id="status" name="status" value={status} onChange={(e) => setStatus(e.target.value)} className={selectClass}>
            <option value="por leer">Por leer</option>
            <option value="leyendo">Leyendo</option>
            <option value="leído">Leído</option>
          </select>
        </div>
        {isRead && (
          <div className="flex flex-col gap-1">
            <label htmlFor="rating" className={labelClass}>Calificación</label>
            <select id="rating" name="rating" defaultValue="bueno" className={selectClass}>
              <option value="preferido">Preferido</option>
              <option value="excelente">Excelente</option>
              <option value="muy bueno">Muy bueno</option>
              <option value="bueno">Bueno</option>
              <option value="normal">Normal</option>
              <option value="más o menos">Más o menos</option>
              <option value="malo">Malo</option>
            </select>
          </div>
        )}
        <div className="flex flex-col gap-1">
          <label htmlFor="format" className={labelClass}>Formato</label>
          <select id="format" name="format" defaultValue="físico" className={selectClass}>
            <option value="físico">Físico</option>
            <option value="digital">Digital</option>
            <option value="audiolibro">Audiolibro</option>
          </select>
        </div>
      </div>

      {isRead && (
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1">
            <label htmlFor="reading_times" className={labelClass}>Veces leído</label>
            <input type="number" id="reading_times" name="reading_times" defaultValue={1} min={0} className={inputClass} />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="read_date" className={labelClass}>Fechas de lectura</label>
            <input type="text" id="read_date" name="read_date" placeholder="2023-06, 2025-01" className={inputClass} />
            <span className="font-body text-xs text-text-muted">Separadas por coma</span>
          </div>
        </div>
      )}

      <div className="grid grid-cols-3 gap-4">
        <div className="flex flex-col gap-1">
          <label htmlFor="fiction" className={labelClass}>Ficción</label>
          <select id="fiction" name="fiction" defaultValue="true" className={selectClass}>
            <option value="true">Sí</option>
            <option value="false">No</option>
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="book_type" className={labelClass}>Tipo de libro</label>
          <select id="book_type" name="book_type" defaultValue="novela" className={selectClass}>
            <option value="novela">Novela</option>
            <option value="cuentos">Cuentos</option>
            <option value="ensayo">Ensayo</option>
            <option value="poesía">Poesía</option>
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="in_library" className={labelClass}>En biblioteca</label>
          <select id="in_library" name="in_library" defaultValue="true" className={selectClass}>
            <option value="true">Sí</option>
            <option value="false">No</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-1">
          <label htmlFor="purchased_date" className={labelClass}>Año de compra</label>
          <input type="number" id="purchased_date" name="purchased_date" className={inputClass} />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="purchased_from" className={labelClass}>Comprado en o regalado por</label>
          <input type="text" id="purchased_from" name="purchased_from" className={inputClass} />
        </div>
      </div>

      {/* Tags */}
      {isRead && <div className="flex flex-col gap-1">
        <label className={labelClass}>Etiquetas</label>

        {selectedTags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-2">
            {selectedTags.map((t) => (
              <span key={t.id} className="font-mono text-xs text-tag-text bg-terracotta px-3.5 py-1.5 rounded-full flex items-center gap-1.5">
                {t.name}
                <button type="button" onClick={() => removeTag(t.id)} className="hover:opacity-70">×</button>
              </span>
            ))}
          </div>
        )}

        <select
          onChange={(e) => {
            const val = e.target.value;
            if (!val) return;
            const tag = tags.find((t) => t.id === val);
            if (tag) addTag(tag);
            e.target.value = "";
          }}
          className={selectClass}
        >
          <option value="">Agregar etiqueta...</option>
          {tags
            .filter((t) => !selectedTags.some((s) => s.id === t.id))
            .map((t) => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
        </select>

        <div className="flex gap-2 mt-1">
          <input
            type="text"
            value={tagSearch}
            onChange={(e) => setTagSearch(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addNewTag();
              }
            }}
            placeholder="Crear nueva etiqueta..."
            className={inputClass}
          />
          {tagSearch && (
            <button type="button" onClick={addNewTag} className={btnPrimary + " shrink-0"}>
              Crear
            </button>
          )}
        </div>

        <input type="hidden" name="tags" value={selectedTags.map((t) => t.name).join(",")} />
      </div>}

      <div className="flex flex-col gap-1">
        <label htmlFor="cover" className={labelClass}>Portada (URL)</label>
        <input type="url" id="cover" name="cover" className={inputClass} />
      </div>

      <button type="submit" className={btnPrimary + " mt-2 self-start"}>
        Guardar libro
      </button>
    </form>
  );
}
