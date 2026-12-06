import React, { useEffect, useMemo, useState } from 'react';
import * as creditosService from '../services/creditosService';
import * as usuarioService from '../services/usuarioService';
import { useAuth } from '../context/AuthContext';
import { BOTON_PRIMARIO, CAMPO, ALERTA_ERROR, ALERTA_EXITO, BOTON_FANTASMA_NEUTRO } from '../styles/brutal';

export default function FormularioTransferencia({ onExito, onCancelar }) {
  const { usuario } = useAuth();
  const [usuarios, setUsuarios] = useState([]);
  const [cargandoUsuarios, setCargandoUsuarios] = useState(true);
  const [receptorId, setReceptorId] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [horas, setHoras] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    let activo = true;
    usuarioService
      .listar()
      .then((data) => {
        if (activo) setUsuarios(data);
      })
      .catch(() => {
        if (activo) setError('No se pudo cargar la lista de usuarios.');
      })
      .finally(() => {
        if (activo) setCargandoUsuarios(false);
      });
    return () => {
      activo = false;
    };
  }, []);

  const candidatos = useMemo(() => {
    return usuarios.filter((u) => u.id !== usuario?.id);
  }, [usuarios, usuario]);

  const filtrados = useMemo(() => {
    if (!busqueda.trim()) return candidatos;
    const q = busqueda.trim().toLowerCase();
    return candidatos.filter((u) => {
      const nombre = `${u.nombre} ${u.apellido}`.toLowerCase();
      const email = u.email.toLowerCase();
      return nombre.includes(q) || email.includes(q);
    });
  }, [candidatos, busqueda]);

  function seleccionar(u) {
    setReceptorId(u.id);
    setBusqueda(`${u.nombre} ${u.apellido}`);
  }

  async function manejarSubmit(e) {
    e.preventDefault();
    setError('');

    if (!receptorId) {
      setError('Selecciona un destinatario de la lista.');
      return;
    }
    const horasNum = Number(horas);
    if (!Number.isFinite(horasNum) || horasNum <= 0) {
      setError('Las horas deben ser un número mayor que cero.');
      return;
    }

    setEnviando(true);
    try {
      const resultado = await creditosService.transferir({
        receptor_id: receptorId,
        horas: horasNum,
        descripcion: descripcion.trim() || undefined,
      });
      onExito(resultado);
    } catch (err) {
      const msg = err?.response?.data?.mensaje || 'No se pudo completar la transferencia.';
      setError(msg);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form
      onSubmit={manejarSubmit}
      className="panel-aparecer bg-surface border border-edge p-5 space-y-4"
    >
      <h3 className="text-lg font-semibold text-white">Transferir horas</h3>

      {error && (
        <p role="alert" className={ALERTA_ERROR}>
          {error}
        </p>
      )}

      <label className="block">
        <span className="text-sm text-zinc-300">Destinatario</span>
        <input
          type="text"
          value={busqueda}
          onChange={(e) => {
            setBusqueda(e.target.value);
            setReceptorId('');
          }}
          placeholder="Buscar por nombre o email..."
          disabled={cargandoUsuarios}
          className={CAMPO}
        />
      </label>

      {!cargandoUsuarios && busqueda && !receptorId && filtrados.length > 0 && (
        <ul className="border border-edge max-h-40 overflow-auto text-sm">
          {filtrados.slice(0, 6).map((u) => (
            <li key={u.id}>
              <button
                type="button"
                onClick={() => seleccionar(u)}
                className="w-full text-left px-3 py-2 hover:bg-violet-700/20"
              >
                <span className="font-medium text-white">{u.nombre} {u.apellido}</span>
                <span className="block text-xs text-zinc-500">{u.email}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {!cargandoUsuarios && busqueda && !receptorId && filtrados.length === 0 && (
        <p className="text-xs text-zinc-500">Sin coincidencias.</p>
      )}

      {receptorId && (
        <p className={`${ALERTA_EXITO} text-xs`}>
          Destinatario seleccionado. Puedes cambiar la búsqueda para elegir otro.
        </p>
      )}

      <label className="block">
        <span className="text-sm text-zinc-300">Cantidad de horas</span>
        <input
          type="number"
          step="0.25"
          min="0"
          value={horas}
          onChange={(e) => setHoras(e.target.value)}
          className={CAMPO}
        />
      </label>

      <label className="block">
        <span className="text-sm text-zinc-300">Descripción (opcional)</span>
        <input
          type="text"
          value={descripcion}
          onChange={(e) => setDescripcion(e.target.value)}
          placeholder="Ej: Clase de guitarra"
          className={CAMPO}
        />
      </label>

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={enviando}
          className={`${BOTON_PRIMARIO} flex-1 disabled:opacity-50`}
        >
          {enviando ? 'Enviando...' : 'Confirmar transferencia'}
        </button>
        <button
          type="button"
          onClick={onCancelar}
          disabled={enviando}
          className={BOTON_FANTASMA_NEUTRO}
        >
          Cancelar
        </button>
      </div>
    </form>
  );
}
