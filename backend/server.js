require('dotenv').config();
const express = require('express');
const cors = require('cors');

const sequelize = require('./config/database');
const routes = require('./routes/index');

const app = express();

// CORS - allow frontend
app.use(cors({
  origin: "http://localhost:3000",
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json());
app.use('/api', routes);

const PORT = process.env.PORT || 5000;

(async () => {
  try {
    await sequelize.authenticate();
    console.log('Database connected!');

    // synchronize models (use { alter: true } in dev; be careful in prod)
    await sequelize.sync({ alter: true });
    console.log('Database tables synchronized!');

    // Start the cron worker AFTER DB is ready
    require('./cron/emailScheduler');

    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  } catch (err) {
    console.error('Error starting server:', err);
    process.exit(1);
  }
})();
