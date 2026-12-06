import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import * as calificacionesService from '../services/calificacionesService';
import * as creditosService from '../services/creditosService';
import EstrellasPuntaje from '../components/EstrellasPuntaje';
import TarjetaCalificacion from '../components/TarjetaCalificacion';
import FormularioCalificacion from '../components/FormularioCalificacion';
import EstadoVacio from '../components/EstadoVacio';
import { ALERTA_ERROR, ALERTA_EXITO, BOTON_PRIMARIO } from '../styles/brutal';

const PESTANAS = [
  { valor: 'recibidas', etiqueta: 'Recibidas' },
  { valor: 'emitidas', etiqueta: 'Emitidas' },
];

export default function Calificaciones() {
  const { usuario } = useAuth();

  const [pestana, setPestana] = useState('recibidas');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');

  const [recibidas, setRecibidas] = useState({ calificaciones: [], promedio: 0, total: 0 });
  const [emitidas, setEmitidas] = useState([]);
  const [historial, setHistorial] = useState([]);

  const [formulario, setFormulario] = useState(null); // { modo: 'crear'|'editar', transaccionId?, receptorNombre?, calificacionInicial? }

  const cargarDatos = useCallback(async () => {
    if (!usuario?.id) return;
    setCargando(true);
    setError('');
    try {
      const [datosRecibidas, datosEmitidas, datosHistorial] = await Promise.all([
        calificacionesService.listarRecibidas(usuario.id),
        calificacionesService.listarEmitidas(usuario.id),
        creditosService.historial(),
      ]);
      setRecibidas(datosRecibidas || { calificaciones: [], promedio: 0, total: 0 });
      setEmitidas(Array.isArray(datosEmitidas) ? datosEmitidas : []);
      setHistorial(Array.isArray(datosHistorial) ? datosHistorial : []);
    } catch (err) {
      setError('No se pudieron cargar las calificaciones.');
    } finally {
      setCargando(false);
    }
  }, [usuario?.id]);

  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);

  const calificacionPorTransaccion = useMemo(() => {
    const mapa = new Map();
    emitidas.forEach((c) => mapa.set(c.transaccion_id, c));
    return mapa;
  }, [emitidas]);

  const transaccionesEnviadas = useMemo(
    () => historial.filter((t) => String(t.emisor_id) === String(usuario?.id)),
    [historial, usuario?.id]
  );

  function abrirCrear(transaccion) {
    const receptorNombre = transaccion.receptor
      ? `${transaccion.receptor.nombre || ''} ${transaccion.receptor.apellido || ''}`.trim()
      : null;
    setFormulario({ modo: 'crear', transaccionId: transaccion.id, receptorNombre });
  }

  function abrirEditar(calificacion) {
    setFormulario({ modo: 'editar', calificacionInicial: calificacion });
  }

  function cancelarFormulario() {
    setFormulario(null);
  }

  async function manejarExito() {
    setMensaje(
      formulario?.modo === 'editar'
        ? 'Calificación actualizada correctamente.'
        : 'Calificación enviada correctamente.'
    );
    setFormulario(null);
    await cargarDatos();
    setTimeout(() => setMensaje(''), 4000);
  }

  async function manejarEliminar(calificacion) {
    const confirmado = window.confirm('¿Eliminar esta calificación?');
    if (!confirmado) return;
    try {
      await calificacionesService.eliminar(calificacion.id);
      setMensaje('Calificación eliminada correctamente.');
      await cargarDatos();
      setTimeout(() => setMensaje(''), 4000);
    } catch (err) {
      setError('No se pudo eliminar la calificación.');
    }
  }

  return (
    <section className="max-w-3xl mx-auto space-y-6">
      <header>
        <p className="font-mono text-xs text-violet-400 tracking-widest mb-1">REPUTACIÓN</p>
        <h1 className="font-display text-2xl font-bold text-white">Calificaciones</h1>
      </header>

      {mensaje && (
        <p role="status" className={ALERTA_EXITO}>
          {mensaje}
        </p>
      )}

      {error && (
        <p role="alert" className={ALERTA_ERROR}>
          {error}
        </p>
      )}

      <nav className="flex gap-2 border-b border-edge">
        {PESTANAS.map((p) => (
          <button
            key={p.valor}
            type="button"
            onClick={() => setPestana(p.valor)}
            className={`px-4 py-2 text-sm font-semibold border-b-2 transition ${
              pestana === p.valor
                ? 'border-violet-500 text-violet-300'
                : 'border-transparent text-zinc-500 hover:text-zinc-300'
            }`}
          >
            {p.etiqueta}
          </button>
        ))}
      </nav>

      {cargando && (
        <p className="text-sm text-zinc-500" role="status">
          Cargando calificaciones...
        </p>
      )}

      {!cargando && formulario && (
        <FormularioCalificacion
          transaccionId={formulario.transaccionId}
          calificacionInicial={formulario.calificacionInicial}
          receptorNombre={formulario.receptorNombre}
          onExito={manejarExito}
          onCancelar={cancelarFormulario}
        />
      )}

      {!cargando && pestana === 'recibidas' && (
        <div className="space-y-4">
          <div className="bg-surface border-2 border-violet-600 p-6">
            <p className="font-mono text-xs text-violet-400 tracking-widest">PROMEDIO RECIBIDO</p>
            <div className="flex items-center gap-2 mt-2">
              <EstrellasPuntaje valor={Math.round(recibidas.promedio)} />
              <span className="text-sm text-zinc-300">
                {recibidas.promedio} ({recibidas.total}{' '}
                {recibidas.total === 1 ? 'calificación' : 'calificaciones'})
              </span>
            </div>
          </div>

          {recibidas.calificaciones.length === 0 && (
            <EstadoVacio titulo="Todavía no recibiste calificaciones.">
              Aparecerán aquí cuando alguien califique un trueque contigo.
            </EstadoVacio>
          )}

          {recibidas.calificaciones.map((c) => (
            <TarjetaCalificacion key={c.id} calificacion={c} persona={c.autor} etiquetaPersona="De" />
          ))}
        </div>
      )}

      {!cargando && pestana === 'emitidas' && (
        <div className="space-y-4">
          {transaccionesEnviadas.length === 0 && (
            <EstadoVacio titulo="No tienes transferencias enviadas para calificar.">
              Cuando envíes horas a alguien, podrás calificar la experiencia aquí.
            </EstadoVacio>
          )}

          {transaccionesEnviadas.map((t) => {
            const calificacionExistente = calificacionPorTransaccion.get(t.id);
            const receptorNombre = t.receptor
              ? `${t.receptor.nombre || ''} ${t.receptor.apellido || ''}`.trim()
              : 'Usuario';

            if (calificacionExistente) {
              return (
                <TarjetaCalificacion
                  key={t.id}
                  calificacion={calificacionExistente}
                  persona={calificacionExistente.receptor || t.receptor}
                  etiquetaPersona="A"
                  onEditar={abrirEditar}
                  onEliminar={manejarEliminar}
                />
              );
            }

            return (
              <article
                key={t.id}
                className="bg-surface border border-edge p-5 flex items-center justify-between gap-3 flex-wrap"
              >
                <div>
                  <p className="text-sm font-semibold text-white">
                    {t.horas} h enviadas a {receptorNombre}
                  </p>
                  {t.descripcion && <p className="text-xs text-zinc-500">{t.descripcion}</p>}
                </div>
                <button type="button" onClick={() => abrirCrear(t)} className={BOTON_PRIMARIO}>
                  Calificar
                </button>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
