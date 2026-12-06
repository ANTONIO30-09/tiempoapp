import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import * as publicacionesService from '../services/publicacionesService';
import TarjetaPublicacion from '../components/TarjetaPublicacion';
import FormularioPublicacion from '../components/FormularioPublicacion';
import MapaPublicaciones from '../components/mapa/MapaPublicaciones';
import EstadoVacio from '../components/EstadoVacio';
import { BOTON_PRIMARIO, ALERTA_ERROR, ALERTA_EXITO } from '../styles/brutal';

const FILTROS_VACIOS = { habilidad: '', ciudad: '', texto: '' };

export default function Publicaciones() {
  const { usuario } = useAuth();

  const [publicaciones, setPublicaciones] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');

  const [filtros, setFiltros] = useState(FILTROS_VACIOS);
  const [filtrosAplicados, setFiltrosAplicados] = useState(FILTROS_VACIOS);

  const [vista, setVista] = useState('lista');
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [publicacionEnEdicion, setPublicacionEnEdicion] = useState(null);

  const formRef = useRef(null);

  const cargarPublicaciones = useCallback(async () => {
    setCargando(true);
    setError('');
    try {
      const filtrosLimpios = Object.fromEntries(
        Object.entries(filtrosAplicados).filter(([, v]) => v && String(v).trim() !== '')
      );
      const data = await publicacionesService.listar(filtrosLimpios);
      setPublicaciones(Array.isArray(data) ? data : []);
    } catch (err) {
      setError('No se pudieron cargar las publicaciones.');
    } finally {
      setCargando(false);
    }
  }, [filtrosAplicados]);

  useEffect(() => {
    cargarPublicaciones();
  }, [cargarPublicaciones]);

  function aplicarFiltros(e) {
    e.preventDefault();
    setFiltrosAplicados({ ...filtros });
  }

  function limpiarFiltros() {
    setFiltros(FILTROS_VACIOS);
    setFiltrosAplicados(FILTROS_VACIOS);
  }

  function abrirCrear() {
    setPublicacionEnEdicion(null);
    setMostrarFormulario(true);
    setTimeout(() => formRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'start' }), 0);
  }

  function abrirEditar(pub) {
    setPublicacionEnEdicion(pub);
    setMostrarFormulario(true);
    setTimeout(() => formRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'start' }), 0);
  }

  function cancelarFormulario() {
    setMostrarFormulario(false);
    setPublicacionEnEdicion(null);
  }

  async function manejarExito() {
    setMensaje(
      publicacionEnEdicion ? 'Publicación actualizada correctamente.' : 'Publicación creada correctamente.'
    );
    setMostrarFormulario(false);
    setPublicacionEnEdicion(null);
    await cargarPublicaciones();
    setTimeout(() => setMensaje(''), 4000);
  }

  async function manejarImagenActualizada() {
    setMensaje('Imagen actualizada correctamente.');
    await cargarPublicaciones();
    setTimeout(() => setMensaje(''), 4000);
  }

  async function manejarEliminar(pub) {
    const confirmado = window.confirm(`¿Eliminar la publicación "${pub.titulo}"?`);
    if (!confirmado) return;
    try {
      await publicacionesService.eliminar(pub.id);
      setMensaje('Publicación eliminada correctamente.');
      await cargarPublicaciones();
      setTimeout(() => setMensaje(''), 4000);
    } catch (err) {
      setError('No se pudo eliminar la publicación.');
    }
  }

  const vacio = useMemo(
    () => !cargando && publicaciones.length === 0,
    [cargando, publicaciones]
  );

  return (
    <section className="max-w-5xl mx-auto space-y-6">
      <header className="flex items-end justify-between flex-wrap gap-3">
        <div>
          <p className="font-mono text-xs text-violet-400 tracking-widest mb-1">EXPLORAR</p>
          <h1 className="font-display text-2xl font-bold text-white">Publicaciones de servicios</h1>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex border border-edge">
            <button
              type="button"
              onClick={() => setVista('lista')}
              className={`font-mono text-xs uppercase px-3 py-1.5 transition ${
                vista === 'lista' ? 'bg-violet-700 text-white' : 'bg-surface text-zinc-400 hover:bg-surface-2'
              }`}
            >
              Lista
            </button>
            <button
              type="button"
              onClick={() => setVista('mapa')}
              className={`font-mono text-xs uppercase px-3 py-1.5 border-l border-edge transition ${
                vista === 'mapa' ? 'bg-violet-700 text-white' : 'bg-surface text-zinc-400 hover:bg-surface-2'
              }`}
            >
              Mapa
            </button>
          </div>
          <button type="button" onClick={abrirCrear} className={BOTON_PRIMARIO}>
            Nueva publicación
          </button>
        </div>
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

      <div ref={formRef}>
        {mostrarFormulario && (
          <FormularioPublicacion
            publicacionInicial={publicacionEnEdicion}
            onExito={manejarExito}
            onCancelar={cancelarFormulario}
          />
        )}
      </div>

      <form
        onSubmit={aplicarFiltros}
        className="flex flex-wrap items-end gap-3 pb-5 border-b border-edge"
      >
        <label className="block">
          <span className="text-xs text-zinc-500">Habilidad</span>
          <input
            type="text"
            value={filtros.habilidad}
            onChange={(e) => setFiltros((f) => ({ ...f, habilidad: e.target.value }))}
            placeholder="Ej: cocina"
            className="mt-1 block w-36 border border-edge bg-surface-2 px-2.5 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
          />
        </label>
        <label className="block">
          <span className="text-xs text-zinc-500">Ciudad</span>
          <input
            type="text"
            value={filtros.ciudad}
            onChange={(e) => setFiltros((f) => ({ ...f, ciudad: e.target.value }))}
            placeholder="Ej: Cochabamba"
            className="mt-1 block w-36 border border-edge bg-surface-2 px-2.5 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
          />
        </label>
        <label className="block">
          <span className="text-xs text-zinc-500">Buscar en título</span>
          <input
            type="text"
            value={filtros.texto}
            onChange={(e) => setFiltros((f) => ({ ...f, texto: e.target.value }))}
            placeholder="Ej: guitarra"
            className="mt-1 block w-36 border border-edge bg-surface-2 px-2.5 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
          />
        </label>
        <button
          type="submit"
          className="font-mono text-xs uppercase px-3 py-[7px] border border-violet-600 text-violet-300 hover:bg-violet-700/20 transition"
        >
          Buscar
        </button>
        <button
          type="button"
          onClick={limpiarFiltros}
          className="font-mono text-xs uppercase px-3 py-[7px] text-zinc-500 hover:text-zinc-300 transition"
        >
          Limpiar
        </button>
      </form>

      <div className="space-y-4">
        {cargando && (
          <p className="text-sm text-zinc-500" role="status">
            Cargando publicaciones...
          </p>
        )}

        {!cargando && vacio && (
          <EstadoVacio titulo="No hay publicaciones que coincidan con los filtros.">
            Ajusta la búsqueda o publica tú el primer servicio.
          </EstadoVacio>
        )}

        {!cargando && !vacio && vista === 'mapa' && (
          <MapaPublicaciones publicaciones={publicaciones} />
        )}

        {!cargando && vista === 'lista' && !vacio && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {publicaciones.map((pub) => (
              <TarjetaPublicacion
                key={pub.id}
                publicacion={pub}
                usuarioActual={usuario}
                onEditar={abrirEditar}
                onEliminar={manejarEliminar}
                onImagenActualizada={manejarImagenActualizada}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
