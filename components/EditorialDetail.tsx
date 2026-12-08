"use client";

import { useState } from "react";
import { updateEditorialAction, deleteEditorialAction } from "@/app/editorials/[id]/actions";
import PencilIcon from "@/components/PencilIcon";
import type { Country } from "@/types/country";

type Props = {
  editorial: { id: string; name: string; country_id: number; country: string };
  countrys: Country[];
  canEdit?: boolean;
};

const labelClass = "font-mono text-[11px] uppercase tracking-widest text-text-muted";
const inputClass = "font-body text-sm text-text bg-background border border-card-border rounded-lg px-4 py-2.5 w-full";
const selectClass = "font-body text-sm text-text bg-background border border-card-border rounded-lg px-4 pr-10 py-2.5 w-full";
const btnPrimary = "bg-primary text-primary-light rounded-lg px-5 py-2 text-sm font-medium hover:opacity-90 transition-opacity";

export default function EditorialDetail({ editorial, countrys, canEdit = false }: Props) {
  const [editing, setEditing] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  if (editing) {
    return (
      <>
        <form
          action={async (formData) => {
            await updateEditorialAction(formData);
            setEditing(false);
          }}
          className="flex flex-col gap-4 flex-1 min-w-0"
        >
          <input type="hidden" name="id" value={editorial.id} />

          <div className="flex flex-col gap-1">
            <label htmlFor="name" className={labelClass}>Nombre</label>
            <input type="text" id="name" name="name" defaultValue={editorial.name} required className={inputClass} />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="country_id" className={labelClass}>País</label>
            <select id="country_id" name="country_id" defaultValue={editorial.country_id} required className={selectClass}>
              <option value="">Seleccionar</option>
              {countrys.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="flex gap-2 mt-2">
            <button type="submit" className={btnPrimary}>
              Guardar
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="border border-card-border rounded-lg px-5 py-2 text-sm font-medium font-body hover:opacity-70 transition-opacity"
            >
              Cancelar
            </button>
          </div>

          <div className="flex justify-end mt-4">
            <button
              type="button"
              onClick={() => setShowDeleteModal(true)}
              className="text-sm text-red-600 font-medium font-body hover:text-red-700 transition-colors"
            >
              Eliminar editorial
            </button>
          </div>
        </form>

        {showDeleteModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <div className="bg-card rounded-xl p-6 max-w-sm w-full mx-4 shadow-lg border border-card-border">
              <h3 className="text-lg font-bold font-heading text-primary mb-2">Eliminar editorial</h3>
              <p className="text-sm text-text-muted font-body mb-6">
                ¿Estás seguro de que deseas eliminar <strong>{editorial.name}</strong>? Esta acción no se puede deshacer.
              </p>
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowDeleteModal(false)}
                  className="border border-card-border rounded-lg px-5 py-2 text-sm font-medium font-body hover:opacity-70 transition-opacity"
                >
                  Cancelar
                </button>
                <form action={deleteEditorialAction}>
                  <input type="hidden" name="id" value={editorial.id} />
                  <button
                    type="submit"
                    className="bg-red-600 text-white rounded-lg px-5 py-2 text-sm font-medium font-body hover:bg-red-700 transition-colors"
                  >
                    Eliminar
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}
      </>
    );
  }

  return (
    <div className="flex flex-col gap-1 flex-1">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="font-heading text-2xl text-primary">{editorial.name}</h1>
          <p className="text-sm text-text-muted font-body mt-1">{editorial.country}</p>
        </div>
        {canEdit && (
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="bg-primary text-primary-light rounded-md p-2 hover:opacity-90 transition-opacity"
            aria-label="Editar editorial"
          >
            <PencilIcon size={16} />
          </button>
        )}
      </div>
    </div>
  );
}
