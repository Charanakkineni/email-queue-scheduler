// src/service/mailService.js
const db = require('../model');
const authUtil = require('../utils/outlook/auth');
const outlookSend = require('../utils/outlook/send');

exports.handleOAuthCallback = async (code) => {
  return await authUtil.exchangeCodeForToken(code);
};

exports.sendEmailViaOutlook = async (to, subject, body, email) => {
  if (!email) throw new Error('Email required');

  const tokenRecord = await db.OutlookToken.findOne({ where: { user_email: email }});
  if (!tokenRecord) throw new Error('User not logged in.');

  // refresh if expired or near expiry
  const expiresOn = tokenRecord.expires_on ? new Date(tokenRecord.expires_on) : null;
  let accessToken = tokenRecord.access_token;

  if (!accessToken || (expiresOn && expiresOn.getTime() <= Date.now() + 60*1000)) {
    accessToken = await authUtil.refreshAccessTokenForEmail(email);
  }

  return await outlookSend.sendEmail(to, subject, body, accessToken);
};
