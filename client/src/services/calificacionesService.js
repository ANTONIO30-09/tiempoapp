import api from './api';

export async function crear(datos) {
  const { data } = await api.post('/api/calificaciones', datos);
  return data;
}

export async function listarRecibidas(usuarioId) {
  const { data } = await api.get(`/api/calificaciones/usuario/${usuarioId}`);
  return data;
}

export async function listarEmitidas(usuarioId) {
  const { data } = await api.get(`/api/calificaciones/usuario/${usuarioId}/emitidas`);
  return data;
}

export async function actualizar(id, datos) {
  const { data } = await api.put(`/api/calificaciones/${id}`, datos);
  return data;
}

export async function eliminar(id) {
  const { data } = await api.delete(`/api/calificaciones/${id}`);
  return data;
}
