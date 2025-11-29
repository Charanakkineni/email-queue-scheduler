const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const OutlookToken = sequelize.define("OutlookToken", {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  user_email: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: false
  },
  refresh_token: {
    type: DataTypes.TEXT,
    allowNull: false
  }
}, {
  tableName: "outlook_tokens",
  timestamps: true,
  createdAt: "created_at",
  updatedAt: false
});

module.exports = OutlookToken;
