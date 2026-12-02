'use strict';

const { DataTypes } = require('sequelize');

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('calificaciones', {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      transaccion_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: 'transacciones', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      autor_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: 'usuarios', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      receptor_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: 'usuarios', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      puntaje: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      comentario: {
        type: DataTypes.TEXT,
      },
      created_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updated_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
    });

    await queryInterface.addIndex('calificaciones', ['transaccion_id'], {
      unique: true,
      name: 'calificaciones_transaccion_id_unique',
    });
    await queryInterface.addIndex('calificaciones', ['autor_id']);
    await queryInterface.addIndex('calificaciones', ['receptor_id']);
  },

  down: async (queryInterface) => {
    await queryInterface.dropTable('calificaciones');
  }
};
