const { Model, DataTypes } = require("sequelize");
const sequelize = require("../config/database");

class EmailQueue extends Model {}

EmailQueue.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    user_email: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    recipient: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    subject: DataTypes.TEXT,
    message: DataTypes.TEXT,
    status: {
      type: DataTypes.STRING,
      defaultValue: "PENDING",
    },
    attempts: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    opened_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    last_error: DataTypes.TEXT,
    sent_at: DataTypes.DATE,
  },

  {
    sequelize,
    modelName: "EmailQueue",
    tableName: "outlook_queue",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: false,
  }
);

module.exports = EmailQueue;
