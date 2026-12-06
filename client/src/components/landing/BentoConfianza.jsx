import React, { useEffect, useState } from 'react';

const ETAPAS_ESCROW = [
  {
    titulo: 'Horas congeladas',
    detalle: 'Se bloquean apenas aceptas un trueque. Nadie puede gastarlas todavía.',
  },
  {
    titulo: 'Servicio entregado',
    detalle: 'La otra persona cumple lo acordado y ambos confirman que pasó.',
  },
  {
    titulo: 'Horas liberadas',
    detalle: 'Recién ahí se mueven del saldo congelado al saldo disponible.',
  },
];

function SimulacionContrato() {
  return (
    <div className="border border-dashed border-edge bg-ink p-4">
      <p className="font-mono text-[11px] text-zinc-500 tracking-widest">
        CONTRATO_ACTIVO #409 // [ 02:00 HRS ]
      </p>

      <span className="inline-block font-mono text-[11px] font-bold uppercase tracking-wide text-pink-300 bg-pink-500/15 border border-pink-500/40 px-2 py-1 mt-3">
        ESTADO: 🔒 HORAS CONGELADAS
      </span>

      <div className="flex gap-1.5 mt-4" role="img" aria-label="2 de 3 etapas completadas">
        <span className="h-2 flex-1 bg-lime-400" />
        <span className="h-2 flex-1 bg-lime-400" />
        <span className="h-2 flex-1 bg-surface-2 border border-edge" />
      </div>

      <p className="text-[11px] text-zinc-500 mt-3">
        Garantía 100%: nadie pierde su tiempo si no hay confirmación mutua.
      </p>
    </div>
  );
}

function PanelEscrow() {
  return (
    <div className="bg-surface border-2 border-violet-600 p-6 md:col-span-2 md:row-span-2 flex flex-col">
      <p className="font-mono text-[11px] text-zinc-500 tracking-widest mb-1">SISTEMA ANTI-ESTAFA</p>
      <h3 className="font-display text-xl font-bold text-white mb-6">Escrow de tiempo</h3>
      <div className="space-y-0">
        {ETAPAS_ESCROW.map((etapa, i) => (
          <div key={etapa.titulo} className="flex gap-4">
            <div className="flex flex-col items-center">
              <div className="h-7 w-7 shrink-0 flex items-center justify-center bg-ink border-2 border-lime-400 font-mono text-xs font-bold text-lime-400">
                {i + 1}
              </div>
              {i < ETAPAS_ESCROW.length - 1 && (
                <div className="escrow-flujo w-[2px] flex-1 my-1" />
              )}
            </div>
            <div className={i < ETAPAS_ESCROW.length - 1 ? 'pb-6' : ''}>
              <h4 className="text-sm font-semibold text-white">{etapa.titulo}</h4>
              <p className="text-xs text-zinc-400 mt-0.5 max-w-xs">{etapa.detalle}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="flex-1 flex flex-col justify-end pt-6">
        <SimulacionContrato />
      </div>
    </div>
  );
}

const BLIPS_RADAR = [
  { top: '18%', left: '58%', tipo: 'REMOTO' },
  { top: '62%', left: '28%', tipo: 'PRESENCIAL' },
  { top: '38%', left: '78%', tipo: 'REMOTO' },
  { top: '78%', left: '60%', tipo: 'PRESENCIAL' },
  { top: '30%', left: '20%', tipo: 'REMOTO' },
];

function PanelRadar() {
  return (
    <div className="bg-surface border border-edge p-5 md:col-start-3 md:row-start-1">
      <p className="font-mono text-[11px] text-zinc-500 tracking-widest mb-1">RADAR DE ACTIVIDAD</p>
      <h3 className="text-sm font-semibold text-white mb-4">Trueques activos ahora</h3>
      <div className="relative mx-auto h-32 w-32 overflow-hidden rounded-full border border-dashed border-violet-600/40">
        <div className="absolute inset-4 rounded-full border border-dashed border-violet-600/30" />
        <div className="absolute inset-8 rounded-full border border-dashed border-violet-600/20" />
        <div className="radar-barrido absolute inset-0 rounded-full" />
        {BLIPS_RADAR.map((b, i) => (
          <span
            key={i}
            className={`absolute h-1.5 w-1.5 rounded-full ${
              b.tipo === 'REMOTO' ? 'bg-lime-400' : 'bg-pink-500'
            }`}
            style={{ top: b.top, left: b.left }}
          />
        ))}
      </div>
      <div className="flex items-center justify-center gap-4 mt-3">
        <span className="flex items-center gap-1.5 font-mono text-[10px] text-zinc-500">
          <span className="h-1.5 w-1.5 rounded-full bg-lime-400" />
          REMOTO
        </span>
        <span className="flex items-center gap-1.5 font-mono text-[10px] text-zinc-500">
          <span className="h-1.5 w-1.5 rounded-full bg-pink-500" />
          PRESENCIAL
        </span>
      </div>
    </div>
  );
}

function PanelMetrica() {
  const total = 1248;
  const [valor, setValor] = useState(0);

  useEffect(() => {
    let frame;
    const inicio = performance.now();
    const duracion = 900;
    function tick(ahora) {
      const t = Math.min(1, (ahora - inicio) / duracion);
      setValor(Math.round(total * (1 - Math.pow(1 - t, 3))));
      if (t < 1) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <div className="bg-surface border border-edge p-5 md:col-start-3 md:row-start-2 flex flex-col justify-center">
      <p className="font-mono text-[11px] text-zinc-500 tracking-widest mb-1">EL BANCO EN NÚMEROS</p>
      <p className="font-mono text-3xl font-bold text-lime-400 tabular-nums">{valor.toLocaleString('es-BO')}</p>
      <p className="text-xs text-zinc-400 -mt-1 mb-3">horas intercambiadas</p>
      <p className="font-mono text-sm font-bold text-white">$0.00</p>
      <p className="text-xs text-zinc-500 -mt-0.5">en comisiones bancarias</p>
    </div>
  );
}

const FILAS_COMPARATIVA = [
  { campo: 'Comisión por operación', tradicional: '3 – 6%', tiempo: '0%' },
  { campo: 'Unidad de valor', tradicional: 'Moneda local', tiempo: '1 hora = 1 hora' },
  { campo: 'Inflación', tradicional: 'Variable', tiempo: 'No existe' },
  { campo: 'Para empezar necesitas', tradicional: 'Una cuenta bancaria', tiempo: 'Una habilidad' },
];

function PanelComparativa() {
  return (
    <div className="bg-surface border border-edge p-5 md:col-span-3">
      <p className="font-mono text-[11px] text-zinc-500 tracking-widest mb-1">COMPARATIVA DIRECTA</p>
      <h3 className="text-sm font-semibold text-white mb-4">Banca tradicional vs. Banco de Tiempo</h3>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-edge text-left">
            <th className="py-2 font-normal" aria-hidden="true"></th>
            <th className="py-2 font-mono text-[11px] font-normal text-zinc-500 tracking-widest">
              BANCA TRADICIONAL
            </th>
            <th className="py-2 font-mono text-[11px] font-normal text-lime-400 tracking-widest">
              BANCO DE TIEMPO
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-edge">
          {FILAS_COMPARATIVA.map((f) => (
            <tr key={f.campo}>
              <td className="py-2.5 pr-3 text-zinc-400">{f.campo}</td>
              <td className="py-2.5 pr-3 text-zinc-500">{f.tradicional}</td>
              <td className="py-2.5 text-white font-semibold">{f.tiempo}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function BentoConfianza() {
  return (
    <section className="max-w-5xl mx-auto px-4 pt-24">
      <p className="font-mono text-xs text-violet-400 tracking-widest text-center mb-2">POR QUÉ CONFIAR</p>
      <h2 className="font-display text-2xl sm:text-3xl font-bold text-white text-center mb-10">
        Nadie puede quedarte debiendo horas
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-3 md:grid-rows-2 gap-5">
        <PanelEscrow />
        <PanelRadar />
        <PanelMetrica />
        <PanelComparativa />
      </div>
    </section>
  );
}
