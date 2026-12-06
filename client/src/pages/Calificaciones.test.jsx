import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import Calificaciones from './Calificaciones';
import * as calificacionesService from '../services/calificacionesService';
import * as creditosService from '../services/creditosService';

vi.mock('../services/calificacionesService', () => ({
  listarRecibidas: vi.fn(),
  listarEmitidas: vi.fn(),
  crear: vi.fn(),
  actualizar: vi.fn(),
  eliminar: vi.fn(),
}));

vi.mock('../services/creditosService', () => ({
  historial: vi.fn(),
}));

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({ usuario: { id: 'mi-id', nombre: 'Ana' } }),
}));

function transaccion(overrides = {}) {
  return {
    id: 't1',
    emisor_id: 'mi-id',
    receptor_id: 'otro-id',
    horas: 2,
    descripcion: 'Clase de cocina',
    receptor: { id: 'otro-id', nombre: 'Carlos', apellido: 'Gómez' },
    emisor: { id: 'mi-id', nombre: 'Ana', apellido: 'Pérez' },
    ...overrides,
  };
}

function calificacion(overrides = {}) {
  return {
    id: 'c1',
    transaccion_id: 't1',
    autor_id: 'mi-id',
    receptor_id: 'otro-id',
    puntaje: 5,
    comentario: 'Excelente',
    created_at: '2026-01-10T10:00:00.000Z',
    receptor: { id: 'otro-id', nombre: 'Carlos', apellido: 'Gómez' },
    autor: { id: 'mi-id', nombre: 'Ana', apellido: 'Pérez' },
    ...overrides,
  };
}

function renderizar() {
  return render(
    <MemoryRouter>
      <Calificaciones />
    </MemoryRouter>
  );
}

describe('Calificaciones', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    calificacionesService.listarRecibidas.mockResolvedValue({
      calificaciones: [],
      promedio: 0,
      total: 0,
    });
    calificacionesService.listarEmitidas.mockResolvedValue([]);
    creditosService.historial.mockResolvedValue([]);
    window.confirm = vi.fn().mockReturnValue(true);
  });

  it('carga los tres recursos al montar', async () => {
    renderizar();

    await waitFor(() => {
      expect(calificacionesService.listarRecibidas).toHaveBeenCalledWith('mi-id');
      expect(calificacionesService.listarEmitidas).toHaveBeenCalledWith('mi-id');
      expect(creditosService.historial).toHaveBeenCalled();
    });
  });

  it('pestaña "Recibidas": muestra promedio, total y la lista', async () => {
    calificacionesService.listarRecibidas.mockResolvedValueOnce({
      calificaciones: [calificacion()],
      promedio: 4.5,
      total: 2,
    });

    renderizar();

    expect(await screen.findByText(/4.5 \(2 calificaciones\)/)).toBeInTheDocument();
    expect(await screen.findByText('Excelente')).toBeInTheDocument();
    expect(screen.getByText(/De Ana Pérez/)).toBeInTheDocument();
  });

  it('pestaña "Recibidas": estado vacío cuando no hay calificaciones', async () => {
    renderizar();

    expect(
      await screen.findByText(/todavía no recibiste calificaciones/i)
    ).toBeInTheDocument();
  });

  it('pestaña "Emitidas": muestra transacción sin calificar con botón "Calificar"', async () => {
    creditosService.historial.mockResolvedValueOnce([transaccion()]);

    renderizar();
    await userEvent.click(screen.getByRole('button', { name: 'Emitidas' }));

    expect(await screen.findByText(/2 h enviadas a Carlos Gómez/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /calificar/i })).toBeInTheDocument();
  });

  it('pestaña "Emitidas": muestra la calificación ya hecha con Editar/Eliminar en vez del botón Calificar', async () => {
    creditosService.historial.mockResolvedValueOnce([transaccion()]);
    calificacionesService.listarEmitidas.mockResolvedValueOnce([calificacion()]);

    renderizar();
    await userEvent.click(screen.getByRole('button', { name: 'Emitidas' }));

    expect(await screen.findByText('Excelente')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /editar/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /eliminar/i })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^calificar$/i })).not.toBeInTheDocument();
  });

  it('abre el formulario de creación al pulsar "Calificar" y crea la calificación', async () => {
    creditosService.historial.mockResolvedValueOnce([transaccion()]);
    calificacionesService.crear.mockResolvedValueOnce(calificacion());

    renderizar();
    await userEvent.click(screen.getByRole('button', { name: 'Emitidas' }));
    await screen.findByText(/2 h enviadas a Carlos Gómez/);

    await userEvent.click(screen.getByRole('button', { name: /calificar/i }));
    expect(screen.getByText('Calificar a Carlos Gómez')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('radio', { name: /5 estrellas/i }));
    await userEvent.click(screen.getByRole('button', { name: /enviar calificación/i }));

    await waitFor(() => {
      expect(calificacionesService.crear).toHaveBeenCalledWith({
        transaccion_id: 't1',
        puntaje: 5,
        comentario: null,
      });
    });
    expect(await screen.findByRole('status')).toHaveTextContent(/enviada correctamente/i);
  });

  it('elimina una calificación emitida con confirmación y refresca', async () => {
    creditosService.historial.mockResolvedValue([transaccion()]);
    calificacionesService.listarEmitidas.mockResolvedValue([calificacion()]);
    calificacionesService.eliminar.mockResolvedValueOnce({ mensaje: 'ok' });

    renderizar();
    await userEvent.click(screen.getByRole('button', { name: 'Emitidas' }));
    await screen.findByText('Excelente');

    await userEvent.click(screen.getByRole('button', { name: /eliminar/i }));

    expect(window.confirm).toHaveBeenCalled();
    await waitFor(() => {
      expect(calificacionesService.eliminar).toHaveBeenCalledWith('c1');
    });
  });

  it('muestra error si falla la carga inicial', async () => {
    creditosService.historial.mockRejectedValueOnce(new Error('boom'));

    renderizar();

    expect(
      await screen.findByRole('alert')
    ).toHaveTextContent(/no se pudieron cargar las calificaciones/i);
  });
});
