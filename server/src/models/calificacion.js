const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const Calificacion = sequelize.define('Calificacion', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  transaccion_id: {
    type: DataTypes.UUID,
    allowNull: false,
    unique: true,
  },
  autor_id: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  receptor_id: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  puntaje: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: { min: 1, max: 5 },
  },
  comentario: {
    type: DataTypes.TEXT,
    validate: { len: [0, 500] },
  },
}, {
  tableName: 'calificaciones',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
});

module.exports = Calificacion;
