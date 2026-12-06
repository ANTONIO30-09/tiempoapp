const TIPOS_PERMITIDOS = ['image/jpeg', 'image/png', 'image/webp'];
const TAMANO_MAXIMO = 5 * 1024 * 1024; // 5 MB

export function validarImagen(archivo) {
  if (!TIPOS_PERMITIDOS.includes(archivo.type)) {
    return 'Solo se permiten imágenes JPG, PNG o WEBP.';
  }
  if (archivo.size > TAMANO_MAXIMO) {
    return 'La imagen no puede superar los 5 MB.';
  }
  return null;
}
