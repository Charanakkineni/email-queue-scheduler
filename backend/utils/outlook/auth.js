// src/utils/outlook/auth.js
const axios = require('axios');
const qs = require('qs');
const db = require('../../model/index'); // adjust if your model path differs

const { CLIENT_ID, CLIENT_SECRET, REDIRECT_URI, TENANT_ID } = process.env;
const TENANT = TENANT_ID || 'common';
const AUTH_ENDPOINT = `https://login.microsoftonline.com/${TENANT}/oauth2/v2.0/authorize`;
const TOKEN_ENDPOINT = `https://login.microsoftonline.com/${TENANT}/oauth2/v2.0/token`;

exports.getAuthUrl = () => {
  const scope = ['offline_access','Mail.Send','openid','profile'].join(' ');
  return AUTH_ENDPOINT +
    `?client_id=${CLIENT_ID}` +
    `&response_type=code` +
    `&redirect_uri=${encodeURIComponent(REDIRECT_URI)}` +
    `&response_mode=query` +
    `&prompt=select_account` +
    `&scope=${encodeURIComponent(scope)}`;
};

exports.exchangeCodeForToken = async (code) => {
  const resp = await axios.post(TOKEN_ENDPOINT,
    qs.stringify({
      client_id: CLIENT_ID,
      client_secret: CLIENT_SECRET,
      grant_type: 'authorization_code',
      code,
      redirect_uri: REDIRECT_URI
    }), { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
  );
  return resp.data; // contains access_token, refresh_token, id_token, expires_in
};

exports.refreshAccessTokenForEmail = async (email) => {
  const tokenRecord = await db.OutlookToken.findOne({ where: { user_email: email }});
  if (!tokenRecord || !tokenRecord.refresh_token) throw new Error('No refresh token');

  const resp = await axios.post(TOKEN_ENDPOINT,
    qs.stringify({
      client_id: CLIENT_ID,
      client_secret: CLIENT_SECRET,
      grant_type: 'refresh_token',
      refresh_token: tokenRecord.refresh_token,
      scope: 'offline_access Mail.Send'
    }), { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
  );

  const { access_token, refresh_token, expires_in } = resp.data;
  const expires_on = new Date(Date.now() + (expires_in || 3600) * 1000);

  await db.OutlookToken.update({
    access_token,
    refresh_token: refresh_token || tokenRecord.refresh_token,
    expires_on
  }, { where: { user_email: email }});

  return access_token;
};
