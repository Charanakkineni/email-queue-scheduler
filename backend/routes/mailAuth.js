// src/routes/mailAuth.js
const express = require('express');
const router = express.Router();
const controller = require('../controller/mailController');

router.get('/login', controller.loginToOutlook);       // /api/outlook/login
router.get('/callback', controller.oauthCallback);     // /api/outlook/callback
router.get('/success', controller.successPage);        // /api/outlook/success
router.get('/logout', controller.logoutUser);         // /api/outlook/logout
router.post('/send', controller.sendEmail);           // /api/outlook/send
router.post('/send-multiple', controller.sendMultiple); // /api/outlook/send-multiple
router.get("/queue", controller.getQueue);
router.post("/enqueue-bulk", controller.enqueueBulk);
router.get("/open-track", controller.trackOpen);


module.exports = router;
