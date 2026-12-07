"use client";

import { useState } from "react";
import { createQuoteAction, updateQuoteAction } from "@/app/books/[id]/actions";
import type { Quote } from "@/types/quote";
import { RichTextEditor } from "@/components/RichTextEditor";
import PencilIcon from "@/components/PencilIcon";

type Props = {
  bookId: string;
  quotes: Quote[];
  canEdit?: boolean;
};

const labelClass = "font-mono text-[11px] uppercase tracking-widest text-text-muted";
const inputClass = "font-body text-sm text-text bg-background border border-card-border rounded-lg px-4 py-2.5";
const btnPrimary = "bg-primary text-primary-light rounded-lg px-[18px] py-[11px] text-[13px] font-medium font-body hover:opacity-90 transition-opacity";

export default function QuoteSection({ bookId, quotes, canEdit = false }: Props) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [contenido, setContenido] = useState("");

  return (
    <section>
      <div className="flex items-end justify-between mb-4">
        <div>
          <p className={labelClass + " mb-1.5"}>Notas de lectura</p>
          <h2 className="font-heading text-[28px] text-text">Citas</h2>
        </div>
        {canEdit && (
          <button type="button" onClick={() => setShowForm(!showForm)} className={btnPrimary}>
            {showForm ? "Cancelar" : "+ Agregar cita"}
          </button>
        )}
      </div>

      {showForm && (
        <form
          action={async (formData) => {
            formData.set("quote", contenido);
            await createQuoteAction(formData);
            setShowForm(false);
            setContenido("");
          }}
          className="flex flex-col gap-4 mb-6 p-6 bg-card border border-card-border rounded-xl"
        >
          <input type="hidden" name="book_id" value={bookId} />

          <div className="flex flex-col gap-1">
            <label className={labelClass}>Cita *</label>
            <input type="hidden" name="quote" value={contenido} />
            <RichTextEditor placeholder="..." onChange={setContenido} limit={10000} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label htmlFor="pages" className={labelClass}>página(s)</label>
              <input type="text" id="pages" name="pages" placeholder="42" className={inputClass} />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="libreta" className={labelClass}>en libreta</label>
              <select id="libreta" name="libreta" defaultValue="false" className={inputClass}>
                <option value="false">No</option>
                <option value="true">Sí</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={!contenido || contenido === "<p></p>"}
            className={btnPrimary + " self-start disabled:opacity-40 disabled:cursor-not-allowed"}
          >
            Guardar cita
          </button>
        </form>
      )}

      {quotes.length === 0 && !showForm && (
        <p className="text-text-muted text-sm font-body">No hay citas aún.</p>
      )}

      <div className="flex flex-col gap-3">
        {quotes.map((q) =>
          editingId === q.id ? (
            <QuoteEditForm key={q.id} quote={q} bookId={bookId} onDone={() => setEditingId(null)} />
          ) : (
            <div
              key={q.id}
              className="bg-card border border-card-border border-l-[6px] border-l-purple rounded-xl px-[26px] py-[22px]"
            >
              <div className="flex justify-between items-start gap-4">
                <div
                  className="font-heading text-[19px] leading-[1.55] text-text flex-1 prose prose-sm max-w-none"
                  dangerouslySetInnerHTML={{ __html: q.quote }}
                />
                {canEdit && (
                  <button
                    type="button"
                    onClick={() => setEditingId(q.id)}
                    className="shrink-0 text-text-muted hover:text-text transition-colors"
                    aria-label="Editar cita"
                  >
                    <PencilIcon />
                  </button>
                )}
              </div>
              <div className="flex gap-4 mt-3">
                {q.pages && <span className={labelClass}>Página {q.pages}</span>}
                {q.libreta && <span className={labelClass}>· En libreta</span>}
              </div>
            </div>
          )
        )}
      </div>
    </section>
  );
}

function QuoteEditForm({ quote, bookId, onDone }: { quote: Quote; bookId: string; onDone: () => void }) {
  return (
    <form
      action={async (formData) => {
        await updateQuoteAction(formData);
        onDone();
      }}
      className="p-5 bg-card border border-primary/30 rounded-xl flex flex-col gap-3"
    >
      <input type="hidden" name="quote_id" value={quote.id} />
      <input type="hidden" name="book_id" value={bookId} />

      <textarea
        name="quote"
        defaultValue={quote.quote}
        required
        rows={3}
        className={inputClass + " resize-y"}
      />

      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-1">
          <label className={labelClass}>Página</label>
          <input type="text" name="pages" defaultValue={quote.pages || ""} className={inputClass} />
        </div>
        <div className="flex flex-col gap-1">
          <label className={labelClass}>En libreta</label>
          <select name="libreta" defaultValue={String(quote.libreta)} className={inputClass}>
            <option value="false">No</option>
            <option value="true">Sí</option>
          </select>
        </div>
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
