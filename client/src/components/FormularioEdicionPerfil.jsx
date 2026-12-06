import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import * as usuarioService from '../services/usuarioService';
import { BOTON_PRIMARIO, CAMPO, ALERTA_ERROR, ALERTA_EXITO } from '../styles/brutal';

export default function FormularioEdicionPerfil() {
  const { usuario, actualizarPerfil } = useAuth();
  const [datos, setDatos] = useState({
    nombre: usuario?.nombre || '',
    apellido: usuario?.apellido || '',
    email: usuario?.email || '',
    habilidades: (usuario?.habilidades || []).join(', '),
    descripcion: usuario?.descripcion || '',
    password: '',
  });
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  function manejarCambio(e) {
    const { name, value } = e.target;
    setDatos((prev) => ({ ...prev, [name]: value }));
  }

  async function manejarSubmit(e) {
    e.preventDefault();
    setError('');
    setMensaje('');

    if (!usuario?.id) {
      setError('No hay usuario autenticado.');
      return;
    }

    const habilidades = datos.habilidades
      .split(',')
      .map((h) => h.trim())
      .filter(Boolean);

    const payload = {
      nombre: datos.nombre.trim(),
      apellido: datos.apellido.trim(),
      email: datos.email.trim(),
      habilidades,
      descripcion: datos.descripcion.trim(),
    };
    if (datos.password) {
      payload.password = datos.password;
    }

    setEnviando(true);
    try {
      const actualizado = await usuarioService.actualizar(usuario.id, payload);
      actualizarPerfil(actualizado);
      setDatos((prev) => ({ ...prev, password: '' }));
      setMensaje('Perfil actualizado correctamente.');
    } catch (err) {
      const msg = err?.response?.data?.mensaje || 'No se pudo actualizar el perfil.';
      setError(msg);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form onSubmit={manejarSubmit} className="space-y-4 bg-surface border border-edge p-6">
      <h2 className="text-lg font-semibold text-white">Editar perfil</h2>

      {error && (
        <p role="alert" className={ALERTA_ERROR}>
          {error}
        </p>
      )}
      {mensaje && (
        <p role="status" className={ALERTA_EXITO}>
          {mensaje}
        </p>
      )}

      <div className="grid grid-cols-2 gap-3">
        <label className="block">
          <span className="text-sm text-zinc-300">Nombre</span>
          <input
            type="text"
            name="nombre"
            value={datos.nombre}
            onChange={manejarCambio}
            className={CAMPO}
          />
        </label>
        <label className="block">
          <span className="text-sm text-zinc-300">Apellido</span>
          <input
            type="text"
            name="apellido"
            value={datos.apellido}
            onChange={manejarCambio}
            className={CAMPO}
          />
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <label className="block">
          <span className="text-sm text-zinc-300">Email</span>
          <input
            type="email"
            name="email"
            value={datos.email}
            onChange={manejarCambio}
            className={CAMPO}
          />
        </label>
        <label className="block">
          <span className="text-sm text-zinc-300">Habilidades (separadas por coma)</span>
          <input
            type="text"
            name="habilidades"
            value={datos.habilidades}
            onChange={manejarCambio}
            className={CAMPO}
          />
        </label>
      </div>

      <label className="block">
        <span className="text-sm text-zinc-300">Descripción</span>
        <textarea
          name="descripcion"
          value={datos.descripcion}
          onChange={manejarCambio}
          rows={3}
          className={CAMPO}
        />
      </label>

      <label className="block">
        <span className="text-sm text-zinc-300">Nueva contraseña (opcional)</span>
        <input
          type="password"
          name="password"
          value={datos.password}
          onChange={manejarCambio}
          placeholder="Dejar en blanco para no cambiar"
          className={CAMPO}
        />
      </label>

      <button
        type="submit"
        disabled={enviando}
        className={`${BOTON_PRIMARIO} w-full sm:w-auto disabled:opacity-50`}
      >
        {enviando ? 'Guardando...' : 'Guardar cambios'}
      </button>
    </form>
  );
}
