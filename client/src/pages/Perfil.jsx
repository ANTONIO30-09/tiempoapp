import React from 'react';
import { useAuth } from '../context/AuthContext';
import FormularioEdicionPerfil from '../components/FormularioEdicionPerfil';
import SubidaAvatar from '../components/SubidaAvatar';

export default function Perfil() {
  const { usuario } = useAuth();

  if (!usuario) {
    return (
      <section className="py-8 text-center text-zinc-400">
        No hay usuario autenticado.
      </section>
    );
  }

  return (
    <section className="max-w-5xl mx-auto">
      <p className="font-mono text-xs text-violet-400 tracking-widest mb-1">CUENTA</p>
      <h1 className="font-display text-2xl font-bold text-white mb-6">Mi perfil</h1>

      <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-6 items-start">
        <div className="bg-surface border-2 border-violet-600 p-6">
          <div className="mb-5">
            <SubidaAvatar />
          </div>

          <dl className="space-y-2 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="shrink-0 text-zinc-500">Nombre</dt>
              <dd className="min-w-0 break-words text-right text-white font-medium">
                {usuario.nombre} {usuario.apellido}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="shrink-0 text-zinc-500">Email</dt>
              <dd className="min-w-0 break-all text-right text-white">{usuario.email}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="shrink-0 text-zinc-500">Ciudad</dt>
              <dd className="min-w-0 break-words text-right text-white">{usuario.ciudad}</dd>
            </div>
            <div className="flex justify-between items-center gap-3">
              <dt className="shrink-0 text-zinc-500">Créditos de tiempo</dt>
              <dd className="shrink-0 font-mono font-bold tabular-nums bg-lime-400 text-ink px-1.5 py-0.5">
                {usuario.creditos_tiempo}H
              </dd>
            </div>
          </dl>

          {usuario.habilidades && usuario.habilidades.length > 0 && (
            <div className="mt-4">
              <h3 className="text-sm font-semibold text-zinc-300 mb-2">Habilidades</h3>
              <div className="flex flex-wrap gap-2">
                {usuario.habilidades.map((h, i) => (
                  <span
                    key={i}
                    className="text-xs bg-pink-500/15 text-pink-300 px-2 py-1"
                  >
                    {h}
                  </span>
                ))}
              </div>
            </div>
          )}

          {usuario.descripcion && (
            <div className="mt-4">
              <h3 className="text-sm font-semibold text-zinc-300 mb-1">Descripción</h3>
              <p className="text-sm text-zinc-400">{usuario.descripcion}</p>
            </div>
          )}
        </div>

        <FormularioEdicionPerfil />
      </div>
    </section>
  );
}
