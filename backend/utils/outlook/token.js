const axios = require("axios");
const qs = require("qs");

const { CLIENT_ID, CLIENT_SECRET, TENANT_ID } = process.env;

exports.refreshAccessToken = async (refreshToken) => {
  const response = await axios.post(
    `https://login.microsoftonline.com/${TENANT_ID}/oauth2/v2.0/token`,
    qs.stringify({
      client_id: CLIENT_ID,
      client_secret: CLIENT_SECRET,
      refresh_token: refreshToken,
      grant_type: "refresh_token",
      scope: "offline_access Mail.Send openid profile"
    }),
    { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
  );

  return response.data;
};
