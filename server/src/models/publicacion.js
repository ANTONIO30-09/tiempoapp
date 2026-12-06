const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const Publicacion = sequelize.define('Publicacion', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  autor_id: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  titulo: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: { notEmpty: true },
  },
  descripcion: {
    type: DataTypes.TEXT,
  },
  horas_estimadas: {
    type: DataTypes.FLOAT,
    allowNull: false,
    validate: { min: 0.01 },
  },
  habilidades: {
    type: DataTypes.ARRAY(DataTypes.STRING),
    defaultValue: [],
  },
  ciudad: {
    type: DataTypes.STRING,
    defaultValue: 'Cochabamba',
  },
  modalidad: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'presencial',
    validate: { isIn: [['presencial', 'remota', 'ambas']] },
  },
  activa: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true,
  },
  imagen_url: {
    type: DataTypes.STRING,
  },
  imagen_public_id: {
    type: DataTypes.STRING,
  },
  latitud: {
    type: DataTypes.FLOAT,
    validate: { min: -90, max: 90 },
  },
  longitud: {
    type: DataTypes.FLOAT,
    validate: { min: -180, max: 180 },
  },
}, {
  tableName: 'publicaciones',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
});

module.exports = Publicacion;
