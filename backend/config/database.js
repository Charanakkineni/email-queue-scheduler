const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASS,
  {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    dialect: 'postgres',
    pool: {
      max: 15,       // 🔼 Increase max connections
      min: 2,
      acquire: 30000,
      idle: 10000
    },
    logging: false,  // optional: disables verbose SQL logs
  },
);


sequelize
  .authenticate()
  .then(() => console.log('Database connected!'))
  .catch((err) => console.error('Database connection error:', err));

module.exports = sequelize;
