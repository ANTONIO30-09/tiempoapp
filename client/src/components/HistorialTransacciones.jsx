import React from 'react';
import EstadoVacio from './EstadoVacio';

function formatearFecha(iso) {
  try {
    return new Date(iso).toLocaleString('es-BO', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export default function HistorialTransacciones({ transacciones, usuarioId, cargando }) {
  if (cargando) {
    return <p className="text-sm text-zinc-500 text-center py-6">Cargando historial...</p>;
  }

  if (!transacciones || transacciones.length === 0) {
    return <EstadoVacio titulo="Aún no tienes movimientos.">Cuando envíes o recibas horas, aparecerán aquí.</EstadoVacio>;
  }

  return (
    <ul className="divide-y divide-edge">
      {transacciones.map((t) => {
        const enviaste = t.emisor_id === usuarioId;
        const otraPersona = enviaste ? t.receptor : t.emisor;
        const nombreOtra = otraPersona
          ? `${otraPersona.nombre} ${otraPersona.apellido}`
          : 'Usuario';

        return (
          <li key={t.id} className="py-3 flex items-center gap-4">
            <span
              className={
                'flex items-center justify-center w-9 h-9 border font-mono text-sm font-bold shrink-0 ' +
                (enviaste
                  ? 'border-pink-500/30 bg-pink-500/10 text-pink-300'
                  : 'border-lime-400/30 bg-lime-400/10 text-lime-400')
              }
            >
              {enviaste ? '↑' : '↓'}
            </span>

            <div className="flex-1 min-w-0">
              <p className="text-sm text-white">
                <span className="font-medium">
                  {enviaste ? 'Enviaste a' : 'Recibiste de'} {nombreOtra}
                </span>
              </p>
              {t.descripcion && (
                <p className="text-xs text-zinc-500 truncate">{t.descripcion}</p>
              )}
              <p className="text-xs text-zinc-600 mt-0.5">{formatearFecha(t.created_at)}</p>
            </div>

            <span
              className={
                'font-mono text-sm font-bold tabular-nums whitespace-nowrap px-1.5 py-0.5 ' +
                (enviaste ? 'text-pink-300 bg-pink-500/15' : 'text-ink bg-lime-400')
              }
            >
              {enviaste ? '-' : '+'}{t.horas}H
            </span>
          </li>
        );
      })}
    </ul>
  );
}
