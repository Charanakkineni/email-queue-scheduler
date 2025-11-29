'use strict';

const fs = require('fs');
const path = require('path');
const Sequelize = require('sequelize');
const sequelize = require('../config/database');
const basename = path.basename(__filename);

const db = {};

fs.readdirSync(__dirname)
  .filter((file) => {
    return (
      file.indexOf('.') !== 0 &&
      file !== basename &&
      file.endsWith('.js')
    );
  })
  .forEach((file) => {
    const modelPath = path.join(__dirname, file);
    const imported = require(modelPath);

    /**
     * CASE 1 — Factory-style model: module.exports = (sequelize, DataTypes) => {}
     */
    if (typeof imported === "function" && !imported.prototype instanceof Sequelize.Model) {
      const model = imported(sequelize, Sequelize.DataTypes);
      db[model.name] = model;
      console.log("[MODEL LOADED] factory:", model.name);
    }

    /**
     * CASE 2 — Class-style Sequelize model: class MyModel extends Model {}
     * Must already be initialized using .init()
     */
    else if (imported.prototype instanceof Sequelize.Model) {
      db[imported.name] = imported;
      console.log("[MODEL LOADED] class:", imported.name);
    }

    /**
     * CASE 3 — Named exports
     */
    else if (typeof imported === "object") {
      Object.values(imported).forEach((model) => {
        if (model.prototype instanceof Sequelize.Model) {
          db[model.name] = model;
          console.log("[MODEL LOADED] class export:", model.name);
        }
      });
    }
  });

db.sequelize = sequelize;
db.Sequelize = Sequelize;

module.exports = db;
