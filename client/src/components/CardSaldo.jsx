import React from 'react';
import { BOTON_PRIMARIO } from '../styles/brutal';

export default function CardSaldo({ saldo, onTransferirClick, cargando }) {
  return (
    <section className="bg-surface border-2 border-violet-600 p-6">
      <p className="font-mono text-xs text-violet-400 tracking-widest">HORAS DISPONIBLES</p>
      <div className="mt-2 flex items-end justify-between flex-wrap gap-4">
        <p className="font-display text-5xl font-extrabold leading-none text-lime-400 tabular-nums">
          {cargando ? '...' : saldo}
        </p>
        <button type="button" onClick={onTransferirClick} className={BOTON_PRIMARIO}>
          Transferir horas
        </button>
      </div>
      <p className="text-xs text-zinc-500 mt-3">
        El tiempo se mide en horas. Puedes enviar parte de tu saldo a otros usuarios.
      </p>
    </section>
  );
}
