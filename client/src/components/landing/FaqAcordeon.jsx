import React from 'react';

const PREGUNTAS = [
  {
    pregunta: '¿Cómo se protege mi cuenta de una estafa?',
    respuesta:
      'Cada trueque pasa por el mismo escrow de tiempo: tus horas se bloquean al aceptar y solo se mueven cuando ambas partes confirman que el trabajo se hizo.',
  },
  {
    pregunta: '¿Qué pasa si alguien no cumple su hora?',
    respuesta:
      'Si el servicio no se entrega, las horas nunca salen del saldo congelado y puedes abrir un reclamo — nadie pierde tiempo que no recibió.',
  },
  {
    pregunta: '¿Con cuánto saldo empiezo?',
    respuesta:
      'Toda cuenta nueva arranca con un saldo inicial, para que puedas pedir tu primer trueque sin tener que ofrecer algo primero.',
  },
];

function Pregunta({ item }) {
  return (
    <details className="group border border-edge bg-surface p-4">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 [&::-webkit-details-marker]:hidden">
        <span className="text-sm font-semibold text-white">{item.pregunta}</span>
        <span className="shrink-0 font-mono text-lime-400 transition-transform duration-200 group-open:rotate-45">
          +
        </span>
      </summary>
      <p className="text-sm text-zinc-400 mt-3">{item.respuesta}</p>
    </details>
  );
}

export default function FaqAcordeon() {
  return (
    <section className="max-w-3xl mx-auto px-4 pt-24 pb-24">
      <p className="font-mono text-xs text-violet-400 tracking-widest text-center mb-2">
        PREGUNTAS FRECUENTES
      </p>
      <h2 className="font-display text-2xl sm:text-3xl font-bold text-white text-center mb-10">
        Antes de empezar
      </h2>
      <div className="space-y-3">
        {PREGUNTAS.map((item) => (
          <Pregunta key={item.pregunta} item={item} />
        ))}
      </div>
    </section>
  );
}
