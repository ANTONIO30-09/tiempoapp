import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import EstrellasPuntaje from './EstrellasPuntaje';

describe('EstrellasPuntaje', () => {
  it('modo lectura: renderiza como img y no expone botones', () => {
    render(<EstrellasPuntaje valor={3} />);

    expect(screen.getByRole('img', { name: /puntaje: 3 de 5/i })).toBeInTheDocument();
    expect(screen.queryByRole('radio')).not.toBeInTheDocument();
  });

  it('modo editable: renderiza 5 radios y marca el seleccionado', () => {
    render(<EstrellasPuntaje valor={2} onCambiar={vi.fn()} />);

    const radios = screen.getAllByRole('radio');
    expect(radios).toHaveLength(5);
    expect(radios[1]).toHaveAttribute('aria-checked', 'true');
    expect(radios[0]).toHaveAttribute('aria-checked', 'false');
  });

  it('llama onCambiar con el número seleccionado', async () => {
    const onCambiar = vi.fn();
    render(<EstrellasPuntaje valor={0} onCambiar={onCambiar} />);

    await userEvent.click(screen.getByRole('radio', { name: /4 estrellas/i }));

    expect(onCambiar).toHaveBeenCalledWith(4);
  });
});
