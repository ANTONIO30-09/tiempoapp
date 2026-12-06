import React, { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import * as creditosService from '../services/creditosService';
import CardSaldo from '../components/CardSaldo';
import FormularioTransferencia from '../components/FormularioTransferencia';
import HistorialTransacciones from '../components/HistorialTransacciones';
import { ALERTA_EXITO } from '../styles/brutal';

export default function Creditos() {
  const { usuario } = useAuth();
  const [saldo, setSaldo] = useState(null);
  const [transacciones, setTransacciones] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [mensaje, setMensaje] = useState('');

  const cargarDatos = useCallback(async () => {
    setCargando(true);
    try {
      const [saldoData, historialData] = await Promise.all([
        creditosService.saldo(),
        creditosService.historial(),
      ]);
      setSaldo(saldoData.creditos_tiempo);
      setTransacciones(historialData);
    } catch (err) {
      setMensaje('No se pudieron cargar los datos de créditos.');
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);

  async function manejarExito(resultado) {
    setMensaje('Transferencia realizada correctamente.');
    setMostrarFormulario(false);
    await cargarDatos();
    // Aseguramos que el saldo coincida con el del backend al momento de la operación
    if (resultado && typeof resultado.saldo === 'number') {
      setSaldo(resultado.saldo);
    }
    setTimeout(() => setMensaje(''), 4000);
  }

  return (
    <section className="max-w-3xl mx-auto space-y-6">
      <div>
        <p className="font-mono text-xs text-violet-400 tracking-widest mb-1">BALANCE</p>
        <h1 className="font-display text-2xl font-bold text-white">Créditos de tiempo</h1>
      </div>

      {mensaje && (
        <p role="status" className={ALERTA_EXITO}>
          {mensaje}
        </p>
      )}

      <CardSaldo
        saldo={saldo === null ? '--' : saldo}
        cargando={cargando}
        onTransferirClick={() => setMostrarFormulario((v) => !v)}
      />

      {mostrarFormulario && (
        <FormularioTransferencia
          onExito={manejarExito}
          onCancelar={() => setMostrarFormulario(false)}
        />
      )}

      <div className="bg-surface border border-edge p-5">
        <h2 className="text-lg font-semibold text-white mb-3">Movimientos</h2>
        <HistorialTransacciones
          transacciones={transacciones}
          usuarioId={usuario?.id}
          cargando={cargando}
        />
      </div>
    </section>
  );
}
