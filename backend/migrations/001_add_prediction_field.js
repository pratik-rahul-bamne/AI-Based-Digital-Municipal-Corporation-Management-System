/**
 * Migration: 001_add_prediction_field.js
 * Adds prediction field to complaints table
 */

module.exports = {
  up: async (queryInterface, Sequelize) => {
    try {
      // Check if column exists before adding
      const table = await queryInterface.describeTable('complaints');
      if (!table.prediction) {
        await queryInterface.addColumn('complaints', 'prediction', {
          type: Sequelize.JSON,
          allowNull: true,
          defaultValue: null
        });
      }
    } catch (err) {
      console.warn('Add prediction column skipped (may already exist):', err.message);
    }
  },

  down: async (queryInterface, Sequelize) => {
    try {
      const table = await queryInterface.describeTable('complaints');
      if (table.prediction) {
        await queryInterface.removeColumn('complaints', 'prediction');
      }
    } catch (err) {
      console.warn('Remove prediction column skipped:', err.message);
    }
  }
};
