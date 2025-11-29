const express = require('express');
const router = express.Router();
const mailRoutes = require("./mailAuth");

router.use("/outlook", mailRoutes);


module.exports = router;
