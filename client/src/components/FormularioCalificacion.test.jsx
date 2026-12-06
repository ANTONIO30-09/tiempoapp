import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import FormularioCalificacion from './FormularioCalificacion';
import * as calificacionesService from '../services/calificacionesService';

vi.mock('../services/calificacionesService', () => ({
  crear: vi.fn(),
  actualizar: vi.fn(),
}));

const CALIFICACION_BASE = {
  id: 'c1',
  transaccion_id: 't1',
  puntaje: 4,
  comentario: 'Bien',
};

describe('FormularioCalificacion', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('modo creación', () => {
    it('renderiza el título "Calificar" con el nombre del receptor', () => {
      render(
        <FormularioCalificacion
          transaccionId="t1"
          receptorNombre="Ana Pérez"
          onExito={vi.fn()}
          onCancelar={vi.fn()}
        />
      );

      expect(screen.getByText('Calificar a Ana Pérez')).toBeInTheDocument();
    });

    it('muestra error si no se selecciona puntaje', async () => {
      render(
        <FormularioCalificacion transaccionId="t1" onExito={vi.fn()} onCancelar={vi.fn()} />
      );

      await userEvent.click(screen.getByRole('button', { name: /enviar calificación/i }));

      expect(screen.getByRole('alert')).toHaveTextContent(/selecciona un puntaje/i);
      expect(calificacionesService.crear).not.toHaveBeenCalled();
    });

    it('limita el comentario a 500 caracteres vía maxLength', () => {
      render(
        <FormularioCalificacion transaccionId="t1" onExito={vi.fn()} onCancelar={vi.fn()} />
      );

      expect(screen.getByLabelText(/comentario/i)).toHaveAttribute('maxLength', '500');
    });

    it('crea la calificación con transaccion_id, puntaje y comentario, y llama onExito', async () => {
      const creada = { id: 'c1', puntaje: 5 };
      calificacionesService.crear.mockResolvedValueOnce(creada);
      const onExito = vi.fn();

      render(
        <FormularioCalificacion transaccionId="t1" onExito={onExito} onCancelar={vi.fn()} />
      );

      await userEvent.click(screen.getByRole('radio', { name: /5 estrellas/i }));
      await userEvent.type(screen.getByLabelText(/comentario/i), 'Excelente trabajo');
      await userEvent.click(screen.getByRole('button', { name: /enviar calificación/i }));

      await waitFor(() => {
        expect(calificacionesService.crear).toHaveBeenCalledWith({
          transaccion_id: 't1',
          puntaje: 5,
          comentario: 'Excelente trabajo',
        });
      });
      expect(onExito).toHaveBeenCalledWith(creada);
    });

    it('muestra el mensaje del backend si crear falla (ej. 409 ya calificada)', async () => {
      calificacionesService.crear.mockRejectedValueOnce({
        response: { data: { mensaje: 'Esta transacción ya fue calificada.' } },
      });

      render(
        <FormularioCalificacion transaccionId="t1" onExito={vi.fn()} onCancelar={vi.fn()} />
      );

      await userEvent.click(screen.getByRole('radio', { name: /3 estrellas/i }));
      await userEvent.click(screen.getByRole('button', { name: /enviar calificación/i }));

      await waitFor(() => {
        expect(screen.getByRole('alert')).toHaveTextContent('Esta transacción ya fue calificada.');
      });
    });

    it('llama onCancelar al hacer click en Cancelar', async () => {
      const onCancelar = vi.fn();
      render(
        <FormularioCalificacion transaccionId="t1" onExito={vi.fn()} onCancelar={onCancelar} />
      );

      await userEvent.click(screen.getByRole('button', { name: /cancelar/i }));

      expect(onCancelar).toHaveBeenCalledTimes(1);
    });
  });

  describe('modo edición', () => {
    it('precarga puntaje y comentario, y muestra el título "Editar calificación"', () => {
      render(
        <FormularioCalificacion
          calificacionInicial={CALIFICACION_BASE}
          onExito={vi.fn()}
          onCancelar={vi.fn()}
        />
      );

      expect(screen.getByText('Editar calificación')).toBeInTheDocument();
      expect(screen.getByLabelText(/comentario/i)).toHaveValue('Bien');
      expect(screen.getByRole('radio', { name: /4 estrellas/i })).toHaveAttribute(
        'aria-checked',
        'true'
      );
    });

    it('actualiza la calificación y llama onExito', async () => {
      const actualizada = { ...CALIFICACION_BASE, puntaje: 2 };
      calificacionesService.actualizar.mockResolvedValueOnce(actualizada);
      const onExito = vi.fn();

      render(
        <FormularioCalificacion
          calificacionInicial={CALIFICACION_BASE}
          onExito={onExito}
          onCancelar={vi.fn()}
        />
      );

      await userEvent.click(screen.getByRole('radio', { name: /2 estrellas/i }));
      await userEvent.click(screen.getByRole('button', { name: /guardar cambios/i }));

      await waitFor(() => {
        expect(calificacionesService.actualizar).toHaveBeenCalledWith('c1', {
          puntaje: 2,
          comentario: 'Bien',
        });
      });
      expect(onExito).toHaveBeenCalledWith(actualizada);
    });

    it('no llama a crear en modo edición', async () => {
      calificacionesService.actualizar.mockResolvedValueOnce(CALIFICACION_BASE);

      render(
        <FormularioCalificacion
          calificacionInicial={CALIFICACION_BASE}
          onExito={vi.fn()}
          onCancelar={vi.fn()}
        />
      );

      await userEvent.click(screen.getByRole('button', { name: /guardar cambios/i }));

      await waitFor(() => {
        expect(calificacionesService.actualizar).toHaveBeenCalled();
      });
      expect(calificacionesService.crear).not.toHaveBeenCalled();
    });
  });
});
