import React from 'react';
import EstrellasPuntaje from './EstrellasPuntaje';
import { BOTON_FANTASMA_VIOLETA, BOTON_FANTASMA_ROJO } from '../styles/brutal';

function nombreCompleto(persona) {
  if (!persona) return null;
  return `${persona.nombre || ''} ${persona.apellido || ''}`.trim() || null;
}

export default function TarjetaCalificacion({
  calificacion,
  persona,
  etiquetaPersona,
  onEditar,
  onEliminar,
}) {
  if (!calificacion) return null;

  const nombre = nombreCompleto(persona);
  const fecha = calificacion.created_at
    ? new Date(calificacion.created_at).toLocaleDateString('es-BO')
    : null;

  return (
    <article className="bg-surface border border-edge p-5 space-y-2">
      <header className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <EstrellasPuntaje valor={calificacion.puntaje} />
          {nombre && (
            <p className="text-xs text-zinc-500 mt-1">
              {etiquetaPersona} {nombre}
            </p>
          )}
        </div>
        {fecha && <span className="text-xs text-zinc-600">{fecha}</span>}
      </header>

      {calificacion.comentario && (
        <p className="text-sm text-zinc-300 whitespace-pre-line">{calificacion.comentario}</p>
      )}

      {(onEditar || onEliminar) && (
        <footer className="flex gap-2 pt-2 border-t border-edge">
          {onEditar && (
            <button
              type="button"
              onClick={() => onEditar(calificacion)}
              className={BOTON_FANTASMA_VIOLETA}
            >
              Editar
            </button>
          )}
          {onEliminar && (
            <button
              type="button"
              onClick={() => onEliminar(calificacion)}
              className={BOTON_FANTASMA_ROJO}
            >
              Eliminar
            </button>
          )}
        </footer>
      )}
    </article>
  );
}
