import api from './api';

export async function subirAvatar(usuarioId, archivo) {
  const formData = new FormData();
  formData.append('avatar', archivo);
  const { data } = await api.post(`/api/usuarios/${usuarioId}/avatar`, formData, {
    headers: { 'Content-Type': undefined },
  });
  return data;
}

export async function eliminarAvatar(usuarioId) {
  const { data } = await api.delete(`/api/usuarios/${usuarioId}/avatar`);
  return data;
}

export async function subirImagenPublicacion(publicacionId, archivo) {
  const formData = new FormData();
  formData.append('imagen', archivo);
  const { data } = await api.post(`/api/publicaciones/${publicacionId}/imagen`, formData, {
    headers: { 'Content-Type': undefined },
  });
  return data;
}

export async function eliminarImagenPublicacion(publicacionId) {
  const { data } = await api.delete(`/api/publicaciones/${publicacionId}/imagen`);
  return data;
}
