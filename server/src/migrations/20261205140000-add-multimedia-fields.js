'use strict';

const { DataTypes } = require('sequelize');

module.exports = {
  up: async (queryInterface) => {
    await queryInterface.addColumn('usuarios', 'avatar_public_id', {
      type: DataTypes.STRING,
      allowNull: true,
    });

    await queryInterface.addColumn('publicaciones', 'imagen_url', {
      type: DataTypes.STRING,
      allowNull: true,
    });
    await queryInterface.addColumn('publicaciones', 'imagen_public_id', {
      type: DataTypes.STRING,
      allowNull: true,
    });
  },

  down: async (queryInterface) => {
    await queryInterface.removeColumn('usuarios', 'avatar_public_id');
    await queryInterface.removeColumn('publicaciones', 'imagen_url');
    await queryInterface.removeColumn('publicaciones', 'imagen_public_id');
  }
};
