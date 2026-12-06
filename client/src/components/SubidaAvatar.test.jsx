import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SubidaAvatar from './SubidaAvatar';
import * as multimediaService from '../services/multimediaService';

vi.mock('../services/multimediaService', () => ({
  subirAvatar: vi.fn(),
  eliminarAvatar: vi.fn(),
}));

const actualizarPerfil = vi.fn();
let usuarioMock;

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({ usuario: usuarioMock, actualizarPerfil }),
}));

function archivoFalso({ type = 'image/jpeg', size = 1024 } = {}) {
  const archivo = new File(['x'.repeat(size)], 'foto.jpg', { type });
  return archivo;
}

describe('SubidaAvatar', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    usuarioMock = { id: 'u1', nombre: 'Ana', apellido: 'Pérez', avatar_url: null };
  });

  it('muestra las iniciales cuando no hay avatar y el botón dice "Subir foto"', () => {
    render(<SubidaAvatar />);

    expect(screen.getByText('AP')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /subir foto/i })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /quitar/i })).not.toBeInTheDocument();
  });

  it('muestra la imagen y el botón "Cambiar foto" cuando ya hay avatar_url', () => {
    usuarioMock.avatar_url = 'https://cloudinary.example/foto.jpg';
    render(<SubidaAvatar />);

    expect(screen.getByAltText('Avatar')).toHaveAttribute(
      'src',
      'https://cloudinary.example/foto.jpg'
    );
    expect(screen.getByRole('button', { name: /cambiar foto/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /quitar/i })).toBeInTheDocument();
  });

  it('sube el archivo seleccionado y actualiza el perfil', async () => {
    multimediaService.subirAvatar.mockResolvedValueOnce({
      ...usuarioMock,
      avatar_url: 'https://cloudinary.example/nueva.jpg',
    });

    render(<SubidaAvatar />);

    const input = screen.getByLabelText(/subir avatar/i);
    await userEvent.upload(input, archivoFalso());

    await waitFor(() => {
      expect(multimediaService.subirAvatar).toHaveBeenCalledWith('u1', expect.any(File));
    });
    expect(actualizarPerfil).toHaveBeenCalledWith(
      expect.objectContaining({ avatar_url: 'https://cloudinary.example/nueva.jpg' })
    );
  });

  it('muestra error y no sube si el tipo de archivo no es válido', async () => {
    render(<SubidaAvatar />);

    const input = screen.getByLabelText(/subir avatar/i);
    // fireEvent (no userEvent.upload) porque el input restringe `accept` y
    // user-event filtraría un archivo con tipo no permitido antes de disparar el change.
    fireEvent.change(input, { target: { files: [archivoFalso({ type: 'application/pdf' })] } });

    expect(screen.getByRole('alert')).toHaveTextContent(/jpg, png o webp/i);
    expect(multimediaService.subirAvatar).not.toHaveBeenCalled();
  });

  it('muestra error y no sube si el archivo supera 5 MB', async () => {
    render(<SubidaAvatar />);

    const input = screen.getByLabelText(/subir avatar/i);
    await userEvent.upload(input, archivoFalso({ size: 5 * 1024 * 1024 + 1 }));

    expect(screen.getByRole('alert')).toHaveTextContent(/5 mb/i);
    expect(multimediaService.subirAvatar).not.toHaveBeenCalled();
  });

  it('muestra el mensaje del backend si la subida falla', async () => {
    multimediaService.subirAvatar.mockRejectedValueOnce({
      response: { data: { mensaje: 'Error del servidor de prueba.' } },
    });

    render(<SubidaAvatar />);

    const input = screen.getByLabelText(/subir avatar/i);
    await userEvent.upload(input, archivoFalso());

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Error del servidor de prueba.');
    });
  });

  it('quita el avatar al hacer click en "Quitar"', async () => {
    usuarioMock.avatar_url = 'https://cloudinary.example/foto.jpg';
    multimediaService.eliminarAvatar.mockResolvedValueOnce({ ...usuarioMock, avatar_url: null });

    render(<SubidaAvatar />);

    await userEvent.click(screen.getByRole('button', { name: /quitar/i }));

    await waitFor(() => {
      expect(multimediaService.eliminarAvatar).toHaveBeenCalledWith('u1');
    });
    expect(actualizarPerfil).toHaveBeenCalledWith(expect.objectContaining({ avatar_url: null }));
  });

  it('no renderiza nada si no hay usuario autenticado', () => {
    usuarioMock = null;
    const { container } = render(<SubidaAvatar />);
    expect(container.firstChild).toBeNull();
  });
});
