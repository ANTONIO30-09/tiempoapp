const { fn, col } = require('sequelize');
const { Usuario, Transaccion, Calificacion } = require('../models');

const COMENTARIO_MAX = 500;
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function validarPuntaje(puntaje) {
  const num = Number(puntaje);
  return Number.isInteger(num) && num >= 1 && num <= 5 ? num : null;
}

exports.crear = async (req, res) => {
  try {
    const usuarioId = req.usuario?.id;
    if (!usuarioId) {
      return res.status(401).json({ mensaje: 'No autenticado.' });
    }

    const { transaccion_id, puntaje, comentario } = req.body;

    if (!transaccion_id || !UUID_REGEX.test(String(transaccion_id))) {
      return res.status(400).json({ mensaje: 'La transacción es obligatoria y debe ser un id válido.' });
    }

    const puntajeNum = validarPuntaje(puntaje);
    if (puntajeNum === null) {
      return res.status(400).json({ mensaje: 'El puntaje debe ser un entero entre 1 y 5.' });
    }

    const comentarioLimpio = comentario ? String(comentario).trim() : null;
    if (comentarioLimpio && comentarioLimpio.length > COMENTARIO_MAX) {
      return res.status(400).json({ mensaje: `El comentario no puede superar los ${COMENTARIO_MAX} caracteres.` });
    }

    const transaccion = await Transaccion.findByPk(transaccion_id);
    if (!transaccion) {
      return res.status(404).json({ mensaje: 'Transacción no encontrada.' });
    }

    if (transaccion.emisor_id !== usuarioId) {
      return res.status(403).json({ mensaje: 'Solo quien realizó la transferencia puede calificar.' });
    }

    const existente = await Calificacion.findOne({ where: { transaccion_id } });
    if (existente) {
      return res.status(409).json({ mensaje: 'Esta transacción ya fue calificada.' });
    }

    const calificacion = await Calificacion.create({
      transaccion_id,
      autor_id: usuarioId,
      receptor_id: transaccion.receptor_id,
      puntaje: puntajeNum,
      comentario: comentarioLimpio || null,
    });

    res.status(201).json(calificacion);
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({ mensaje: 'Esta transacción ya fue calificada.' });
    }
    console.error(error);
    res.status(500).json({ mensaje: 'Error al crear la calificación.' });
  }
};

exports.listarPorUsuario = async (req, res) => {
  try {
    const { id } = req.params;
    if (!UUID_REGEX.test(String(id))) {
      return res.status(400).json({ mensaje: 'Id de usuario inválido.' });
    }

    const usuario = await Usuario.findByPk(id);
    if (!usuario) {
      return res.status(404).json({ mensaje: 'Usuario no encontrado.' });
    }

    const calificaciones = await Calificacion.findAll({
      where: { receptor_id: id },
      include: [{ model: Usuario, as: 'autor', attributes: ['id', 'nombre', 'apellido'] }],
      order: [['created_at', 'DESC']],
    });

    const resumen = await Calificacion.findOne({
      where: { receptor_id: id },
      attributes: [
        [fn('AVG', col('puntaje')), 'promedio'],
        [fn('COUNT', col('id')), 'total'],
      ],
      raw: true,
    });

    const total = Number(resumen?.total) || 0;
    const promedio = total > 0 ? Math.round(Number(resumen.promedio) * 100) / 100 : 0;

    res.json({ calificaciones, promedio, total });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al obtener las calificaciones.' });
  }
};

exports.listarEmitidasPorUsuario = async (req, res) => {
  try {
    const { id } = req.params;
    if (!UUID_REGEX.test(String(id))) {
      return res.status(400).json({ mensaje: 'Id de usuario inválido.' });
    }

    const usuario = await Usuario.findByPk(id);
    if (!usuario) {
      return res.status(404).json({ mensaje: 'Usuario no encontrado.' });
    }

    const calificaciones = await Calificacion.findAll({
      where: { autor_id: id },
      include: [{ model: Usuario, as: 'receptor', attributes: ['id', 'nombre', 'apellido'] }],
      order: [['created_at', 'DESC']],
    });

    res.json(calificaciones);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al obtener las calificaciones emitidas.' });
  }
};

exports.actualizar = async (req, res) => {
  try {
    const usuarioId = req.usuario?.id;
    if (!usuarioId) {
      return res.status(401).json({ mensaje: 'No autenticado.' });
    }

    const { id } = req.params;
    if (!UUID_REGEX.test(String(id))) {
      return res.status(400).json({ mensaje: 'Id de calificación inválido.' });
    }

    const { puntaje, comentario } = req.body;

    if (puntaje === undefined && comentario === undefined) {
      return res.status(400).json({ mensaje: 'Envía al menos el puntaje o el comentario para actualizar.' });
    }

    const cambios = {};

    if (puntaje !== undefined) {
      const puntajeNum = validarPuntaje(puntaje);
      if (puntajeNum === null) {
        return res.status(400).json({ mensaje: 'El puntaje debe ser un entero entre 1 y 5.' });
      }
      cambios.puntaje = puntajeNum;
    }

    if (comentario !== undefined) {
      const comentarioLimpio = comentario ? String(comentario).trim() : null;
      if (comentarioLimpio && comentarioLimpio.length > COMENTARIO_MAX) {
        return res.status(400).json({ mensaje: `El comentario no puede superar los ${COMENTARIO_MAX} caracteres.` });
      }
      cambios.comentario = comentarioLimpio || null;
    }

    const calificacion = await Calificacion.findByPk(id);
    if (!calificacion) {
      return res.status(404).json({ mensaje: 'Calificación no encontrada.' });
    }

    if (calificacion.autor_id !== usuarioId) {
      return res.status(403).json({ mensaje: 'No tienes permiso para modificar esta calificación.' });
    }

    await calificacion.update(cambios);
    res.json(calificacion);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al actualizar la calificación.' });
  }
};

exports.eliminar = async (req, res) => {
  try {
    const usuarioId = req.usuario?.id;
    if (!usuarioId) {
      return res.status(401).json({ mensaje: 'No autenticado.' });
    }

    const { id } = req.params;
    if (!UUID_REGEX.test(String(id))) {
      return res.status(400).json({ mensaje: 'Id de calificación inválido.' });
    }

    const calificacion = await Calificacion.findByPk(id);
    if (!calificacion) {
      return res.status(404).json({ mensaje: 'Calificación no encontrada.' });
    }

    if (calificacion.autor_id !== usuarioId) {
      return res.status(403).json({ mensaje: 'No tienes permiso para eliminar esta calificación.' });
    }

    await calificacion.destroy();
    res.json({ mensaje: 'Calificación eliminada correctamente.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al eliminar la calificación.' });
  }
};
