import React from 'react';
import { Link } from 'react-router-dom';
import { BOTON_PRIMARIO_SM } from '../../styles/brutal';

const OFERTAS_DEMO = [
  { iniciales: 'AM', nombre: 'Ana M.', trueques: 12, habilidad: 'Diseño de logos e identidad visual', categoria: 'Diseño', horas: 2 },
  { iniciales: 'CR', nombre: 'Carlos R.', trueques: 8, habilidad: 'Reparación de electrodomésticos', categoria: 'Hogar', horas: 1 },
  { iniciales: 'ML', nombre: 'Marta L.', trueques: 21, habilidad: 'Clases particulares de inglés', categoria: 'Idiomas', horas: 1 },
  { iniciales: 'DS', nombre: 'Diego S.', trueques: 15, habilidad: 'Páginas web con React', categoria: 'Tecnología', horas: 4 },
];

function TicketOferta({ oferta }) {
  return (
    <div className="bg-surface border-2 border-edge p-4 shadow-[5px_5px_0_0_#000000] flex flex-col">
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 shrink-0 rounded-full flex items-center justify-center bg-violet-700/20 border-2 border-violet-600 font-mono text-xs font-bold text-violet-300">
          {oferta.iniciales}
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-white truncate">{oferta.nombre}</p>
          <p className="font-mono text-[10px] text-lime-400">✓ {oferta.trueques} trueques</p>
        </div>
      </div>

      <p className="text-sm text-zinc-300 mt-3 flex-1">{oferta.habilidad}</p>

      <div className="flex items-center justify-between gap-2 mt-3">
        <span className="font-mono text-[10px] uppercase tracking-wide text-pink-300 bg-pink-500/15 px-2 py-0.5 border border-pink-500/40">
          {oferta.categoria}
        </span>
        <span className="font-mono text-xs font-bold bg-lime-400 text-ink px-2 py-0.5 border border-black tabular-nums">
          [ {String(oferta.horas).padStart(2, '0')}:00 HRS ]
        </span>
      </div>

      <Link to="/registro" className={`${BOTON_PRIMARIO_SM} mt-3 w-full text-center`}>
        Proponer trueque
      </Link>
    </div>
  );
}

export default function MuroOfertas() {
  return (
    <section id="trueques" className="max-w-5xl mx-auto px-4 pt-24">
      <p className="font-mono text-xs text-violet-400 tracking-widest text-center mb-2">COMUNIDAD ACTIVA</p>
      <h2 className="font-display text-2xl sm:text-3xl font-bold text-white text-center mb-10">
        Así se ve la comunidad hoy
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {OFERTAS_DEMO.map((o) => (
          <TicketOferta key={o.nombre} oferta={o} />
        ))}
      </div>
    </section>
  );
}
