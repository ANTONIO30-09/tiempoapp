import React, { useMemo, useState } from 'react';

const HABILIDADES_DEMO = [
  'Diseño gráfico',
  'Clases de inglés',
  'Reparaciones del hogar',
  'Soporte técnico',
  'Jardinería',
  'Cocina',
  'Programación',
  'Fotografía',
];

const SERVICIOS_DEMO = [
  { nombre: 'Corte de cabello', horas: 1 },
  { nombre: 'Clase de inglés (1h)', horas: 1 },
  { nombre: 'Reparación de un enchufe', horas: 1 },
  { nombre: 'Clase de Excel básico', horas: 2 },
  { nombre: 'Armado de currículum', horas: 2 },
  { nombre: 'Sesión de fotos de producto', horas: 3 },
  { nombre: 'Clases de guitarra (3 sesiones)', horas: 3 },
  { nombre: 'Landing page simple', horas: 4 },
  { nombre: 'Mudanza con camioneta', horas: 4 },
  { nombre: 'Logo + identidad básica', horas: 5 },
  { nombre: 'Clases de guitarra (un mes)', horas: 6 },
  { nombre: 'Página web completa', horas: 8 },
];

// Simulador de trueque: 1 hora siempre vale 1 hora, sin importar la habilidad
// elegida — por eso la habilidad no filtra nada, solo las horas desbloquean.
export default function SimuladorTrueque() {
  const [habilidad, setHabilidad] = useState(HABILIDADES_DEMO[0]);
  const [horas, setHoras] = useState(3);

  const desbloqueados = useMemo(
    () => SERVICIOS_DEMO.filter((s) => s.horas <= horas),
    [horas]
  );

  return (
    <div className="w-full max-w-sm mx-auto lg:mx-0 lg:ml-auto bg-surface border-2 border-lime-400 shadow-[6px_6px_0_0_#000000]">
      <div className="flex items-center gap-2 border-b-2 border-edge bg-surface-2 px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-pink-500" />
        <span className="h-2.5 w-2.5 rounded-full bg-lime-400" />
        <span className="h-2.5 w-2.5 rounded-full bg-violet-500" />
        <span className="ml-2 font-mono text-[11px] text-zinc-500">simulador_de_trueque.ticket</span>
      </div>

      <div className="p-4 space-y-4">
        <label className="block">
          <span className="font-mono text-[11px] text-zinc-500 tracking-widest">SÉ HACER</span>
          <select
            value={habilidad}
            onChange={(e) => setHabilidad(e.target.value)}
            className="mt-1 w-full border border-edge bg-surface-2 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-lime-400"
          >
            {HABILIDADES_DEMO.map((h) => (
              <option key={h} value={h}>
                {h}
              </option>
            ))}
          </select>
        </label>

        <div>
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] text-zinc-500 tracking-widest">HORAS A OFRECER</span>
            <span className="font-mono text-sm font-bold text-lime-400 tabular-nums">
              {String(horas).padStart(2, '0')}:00 HR
            </span>
          </div>
          <input
            type="range"
            min={1}
            max={8}
            value={horas}
            onChange={(e) => setHoras(Number(e.target.value))}
            className="mt-2 w-full accent-lime-400"
            aria-label="Horas a ofrecer"
          />
        </div>

        <div className="border-t-2 border-dashed border-edge pt-3">
          <p className="font-mono text-[11px] text-zinc-500 tracking-widest mb-2">
            DESBLOQUEAS HOY ({desbloqueados.length})
          </p>
          <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
            {desbloqueados.map((s) => (
              <div key={s.nombre} className="flex items-center justify-between gap-2 text-xs">
                <span className="text-zinc-300 truncate">{s.nombre}</span>
                <span className="shrink-0 font-mono font-bold bg-lime-400/15 text-lime-400 px-1.5 py-0.5 tabular-nums">
                  {String(s.horas).padStart(2, '0')}:00
                </span>
              </div>
            ))}
            {desbloqueados.length === 0 && (
              <p className="text-xs text-zinc-600">Sube las horas para ver qué se desbloquea.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
