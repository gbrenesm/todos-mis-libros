"use client";

import { useState } from "react";
import { createStoryAction, updateStoryAction } from "@/app/books/[id]/actions";
import PencilIcon from "@/components/PencilIcon";
import type { Story } from "@/types/story";

type Props = {
  bookId: string;
  storys: Story[];
  canEdit?: boolean;
};

const ratingColors: Record<string, string> = {
  preferido: "#A8553B",
  excelente: "#2A6F6B",
  "muy bueno": "#1D4A44",
  bueno: "#C4965A",
  normal: "#C8755A",
  "más o menos": "#8B7B63",
  malo: "#2C1A0E",
};

const labelClass = "font-mono text-[11px] uppercase tracking-widest text-text-muted";
const inputClass = "font-body text-sm text-text bg-background border border-card-border rounded-lg px-4 py-2.5";
const btnPrimary = "bg-primary text-primary-light rounded-lg px-[18px] py-[11px] text-[13px] font-medium font-body hover:opacity-90 transition-opacity";

export default function StorySection({ bookId, storys, canEdit = false }: Props) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  return (
    <section>
      <div className="mb-4">
        <p className={labelClass + " mb-1.5"}>Contenido</p>
        <h2 className="font-heading text-[28px] text-text">Cuentos / Relatos</h2>
        {canEdit && (
          <button type="button" onClick={() => setShowForm(!showForm)} className={btnPrimary + " w-full md:w-auto mt-3"}>
            {showForm ? "Cancelar" : "+ Agregar cuento"}
          </button>
        )}
      </div>

      {showForm && (
        <form
          action={async (formData) => {
            await createStoryAction(formData);
            setShowForm(false);
          }}
          className="flex flex-col gap-4 mb-6 p-6 bg-card border border-card-border rounded-xl"
        >
          <input type="hidden" name="book_id" value={bookId} />

          <div className="flex flex-col gap-1">
            <label htmlFor="story-name" className={labelClass}>Nombre *</label>
            <input type="text" id="story-name" name="name" required className={inputClass} />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="description" className={labelClass}>Descripción</label>
            <textarea id="description" name="description" rows={3} className={inputClass + " resize-y"} />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="story-rating" className={labelClass}>Calificación</label>
            <select id="story-rating" name="rating" defaultValue="bueno" className={inputClass}>
              <option value="preferido">Preferido</option>
              <option value="excelente">Excelente</option>
              <option value="muy bueno">Muy bueno</option>
              <option value="bueno">Bueno</option>
              <option value="normal">Normal</option>
              <option value="más o menos">Más o menos</option>
              <option value="malo">Malo</option>
            </select>
          </div>

          <button type="submit" className={btnPrimary + " self-start"}>
            Guardar cuento
          </button>
        </form>
      )}

      {storys.length === 0 && !showForm && (
        <p className="text-text-muted text-sm font-body">No hay cuentos aún.</p>
      )}

      <div className="grid gap-3">
        {storys.map((s) =>
          editingId === s.id ? (
            <StoryEditForm key={s.id} story={s} bookId={bookId} onDone={() => setEditingId(null)} />
          ) : (
            <div
              key={s.id}
              className="bg-card border border-card-border border-l-[6px] border-l-gold rounded-xl px-6 py-[18px]"
            >
              <div className="flex justify-between items-start gap-4">
                <div className="flex-1">
                  <h3 className="font-heading text-lg text-text">{s.name}</h3>
                  {s.description && (
                    <p className="font-body text-[15px] leading-[1.55] text-text mt-2">
                      {s.description}
                    </p>
                  )}
                </div>
                {canEdit && (
                  <button
                    type="button"
                    onClick={() => setEditingId(s.id)}
                    className="shrink-0 text-text-muted hover:text-text transition-colors"
                    aria-label="Editar cuento"
                  >
                    <PencilIcon />
                  </button>
                )}
              </div>
              <div className="flex items-center gap-1.5 mt-3 font-body text-[13px] font-medium text-text">
                <i
                  className="w-[9px] h-[9px] rounded-full inline-block outline outline-1.5 outline-card"
                  style={{ background: ratingColors[s.rating] ?? "#8B7B63" }}
                />
                {s.rating}
              </div>
            </div>
          )
        )}
      </div>
    </section>
  );
}

function StoryEditForm({ story, bookId, onDone }: { story: Story; bookId: string; onDone: () => void }) {
  return (
    <form
      action={async (formData) => {
        await updateStoryAction(formData);
        onDone();
      }}
      className="p-5 bg-card border border-primary/30 rounded-xl flex flex-col gap-3"
    >
      <input type="hidden" name="story_id" value={story.id} />
      <input type="hidden" name="book_id" value={bookId} />

      <div className="flex flex-col gap-1">
        <label className={labelClass}>Nombre</label>
        <input type="text" name="name" defaultValue={story.name} required className={inputClass} />
      </div>

      <div className="flex flex-col gap-1">
        <label className={labelClass}>Descripción</label>
        <textarea name="description" defaultValue={story.description || ""} rows={3} className={inputClass + " resize-y"} />
      </div>

      <div className="flex flex-col gap-1">
        <label className={labelClass}>Calificación</label>
        <select name="rating" defaultValue={story.rating} className={inputClass}>
          <option value="preferido">Preferido</option>
          <option value="muy bueno">Muy bueno</option>
          <option value="bueno">Bueno</option>
          <option value="más o menos">Más o menos</option>
          <option value="malo">Malo</option>
        </select>
      </div>

      <div className="flex gap-2">
        <button type="submit" className={btnPrimary}>Guardar</button>
        <button type="button" onClick={onDone} className="border border-card-border rounded-lg px-5 py-2 text-[13px] font-medium font-body hover:opacity-70 transition-opacity">
          Cancelar
        </button>
      </div>
    </form>
  );
}
