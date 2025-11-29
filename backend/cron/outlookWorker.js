const { Worker } = require("bullmq");
const axios = require("axios");
const msal = require("@azure/msal-node");
const { connection } = require("../utils/queue");
const EmailQueue = require("../model/EmailQueue");
const OutlookToken = require("../model/OutlookTokenModel");

require("dotenv").config();

// MSAL client for Outlook OAuth
const msalClient = new msal.ConfidentialClientApplication({
  auth: {
    clientId: process.env.CLIENT_ID,
    authority: `https://login.microsoftonline.com/${process.env.TENANT_ID}`,
    clientSecret: process.env.CLIENT_SECRET,
  },
});

const worker = new Worker(
  "outlook-email-queue",
  async (job) => {
    const { queueId } = job.data;

    const row = await EmailQueue.findByPk(queueId);
    if (!row) throw new Error("Queue row not found");

    const tokenRow = await OutlookToken.findOne({
      where: { user_email: row.user_email },
    });
    if (!tokenRow) throw new Error("OAuth token not found");

    // Refresh access token
    const tokenResp = await msalClient.acquireTokenByRefreshToken({
      refreshToken: tokenRow.refresh_token,
      scopes: ["https://graph.microsoft.com/Mail.Send"],
    });

    const accessToken = tokenResp.accessToken;

    // Build tracking pixel URL
    // Generate CID for tracking
    const trackingCid = `track_${row.id}`;

    // Build the HTML body using CID reference
    const htmlBody = `
<!DOCTYPE html>
<html>
<body>
  <div>${row.message || ""}</div>
  <img src="cid:${trackingCid}" width="1" height="1" />
</body>
</html>
`;

    // Transparent 1x1 PNG as a Buffer
    const pixelBuffer = Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMB/Ub8ns8AAAAASUVORK5CYII=",
      "base64"
    );

    // Send email with attachments (CID embedded image)
    await axios.post(
      "https://graph.microsoft.com/v1.0/me/sendMail",
      {
        message: {
          subject: row.subject,
          body: { contentType: "HTML", content: htmlBody },
          toRecipients: [{ emailAddress: { address: row.recipient } }],
          attachments: [
            {
              "@odata.type": "#microsoft.graph.fileAttachment",
              name: `${trackingCid}.png`,
              contentBytes: pixelBuffer.toString("base64"),
              isInline: true,
              contentId: trackingCid,
            },
          ],
        },
        saveToSentItems: true,
      },
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );

    // Update DB
    await row.update({
      status: "SENT",
      sent_at: new Date(),
      attempts: row.attempts + 1,
    });

    return { ok: true };
  },
  {
    connection,
    concurrency: 5,
    limiter: {
      max: 5,
      duration: 5 * 60 * 1000, // 5 minutes
    },
  }
);

worker.on("completed", (job) => {
  console.log("📨 Email Sent:", job.id);
});

worker.on("failed", (job, err) => {
  console.error("❌ Email Failed:", job.id, err.message);
});

module.exports = worker;
