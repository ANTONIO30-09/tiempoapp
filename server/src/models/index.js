const sequelize = require('../config/sequelize');
const Usuario = require('./usuario');
const Transaccion = require('./transaccion');
const Publicacion = require('./publicacion');
const Calificacion = require('./calificacion');

Usuario.hasMany(Transaccion, {
  as: 'transaccionesEnviadas',
  foreignKey: 'emisor_id',
});

Usuario.hasMany(Transaccion, {
  as: 'transaccionesRecibidas',
  foreignKey: 'receptor_id',
});

Transaccion.belongsTo(Usuario, {
  as: 'emisor',
  foreignKey: 'emisor_id',
});

Transaccion.belongsTo(Usuario, {
  as: 'receptor',
  foreignKey: 'receptor_id',
});

Usuario.hasMany(Publicacion, {
  as: 'publicaciones',
  foreignKey: 'autor_id',
});

Publicacion.belongsTo(Usuario, {
  as: 'autor',
  foreignKey: 'autor_id',
});

Usuario.hasMany(Calificacion, {
  as: 'calificacionesEmitidas',
  foreignKey: 'autor_id',
});

Usuario.hasMany(Calificacion, {
  as: 'calificacionesRecibidas',
  foreignKey: 'receptor_id',
});

Calificacion.belongsTo(Usuario, {
  as: 'autor',
  foreignKey: 'autor_id',
});

Calificacion.belongsTo(Usuario, {
  as: 'receptor',
  foreignKey: 'receptor_id',
});

Transaccion.hasOne(Calificacion, {
  as: 'calificacion',
  foreignKey: 'transaccion_id',
});

Calificacion.belongsTo(Transaccion, {
  as: 'transaccion',
  foreignKey: 'transaccion_id',
});

const db = {
  sequelize,
  Usuario,
  Transaccion,
  Publicacion,
  Calificacion,
};

module.exports = db;
