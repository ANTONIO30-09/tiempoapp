'use strict';

const { DataTypes } = require('sequelize');

module.exports = {
  up: async (queryInterface) => {
    await queryInterface.addColumn('publicaciones', 'latitud', {
      type: DataTypes.FLOAT,
      allowNull: true,
    });
    await queryInterface.addColumn('publicaciones', 'longitud', {
      type: DataTypes.FLOAT,
      allowNull: true,
    });
  },

  down: async (queryInterface) => {
    await queryInterface.removeColumn('publicaciones', 'latitud');
    await queryInterface.removeColumn('publicaciones', 'longitud');
  }
};
