// src/controller/mailController.js
const mailService = require("../service/mailService");
const db = require("../model"); // auto-loaded models (object style)
const outlookAuth = require("../utils/outlook/auth");

const EmailQueue = db.EmailQueue;
const { emailQueue } = require("../utils/queue"); 
const OutlookToken = db.OutlookToken;

// 1. Redirect user to Microsoft OAuth login
exports.loginToOutlook = (req, res) => {
  const url = outlookAuth.getAuthUrl();
  return res.redirect(url);
};

// 2. OAuth Callback
exports.oauthCallback = async (req, res) => {
  try {
    const { code } = req.query;
    if (!code)
      return res.status(400).json({ error: "Missing authorization code" });

    const tokens = await mailService.handleOAuthCallback(code);
    const { access_token, refresh_token, id_token, expires_in } = tokens;

    if (!id_token) {
      throw new Error("No id_token returned from OAuth token exchange");
    }

    const payload = JSON.parse(
      Buffer.from(id_token.split(".")[1], "base64").toString()
    );
    const email = payload.preferred_username;

    if (!OutlookToken) throw new Error("OutlookToken model not found");

    await OutlookToken.upsert({
      user_email: email,
      access_token,
      refresh_token,
      expires_on: new Date(Date.now() + expires_in * 1000),
    });

    return res.redirect(`http://localhost:3000/outlook-success?email=${email}`);
  } catch (err) {
    console.error("CALLBACK ERROR:", err);
    return res
      .status(500)
      .json({ error: "Callback failed", details: err.message });
  }
};

// 3. Success page for testing
exports.successPage = (req, res) => {
  const email = req.query.email || "Unknown";
  res.send(`
    <html>
      <head><title>Outlook Connected</title></head>
      <body style="font-family: Arial; padding:20px;">
        <h2>Outlook Connected!</h2>
        <p>You are logged in as: <b>${email}</b></p>
        <p>You may close this window and return to the app.</p>
      </body>
    </html>
  `);
};

// 4. Logout Outlook (Delete tokens)
exports.logoutUser = async (req, res) => {
  try {
    const { email } = req.query;
    if (!email)
      return res.status(400).json({ success: false, error: "email required" });
    if (!OutlookToken)
      return res
        .status(500)
        .json({ success: false, error: "OutlookToken model missing" });

    await OutlookToken.destroy({ where: { user_email: email } });
    return res.json({ success: true, message: "Logged out successfully" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: err.message });
  }
};

// 5. Send Single Email
exports.sendEmail = async (req, res) => {
  try {
    const { to, subject, message, email } = req.body;
    if (!email)
      return res
        .status(400)
        .json({ success: false, error: "Email field missing" });

    const result = await mailService.sendEmailViaOutlook(
      to,
      subject,
      message,
      email
    );
    return res.json({ success: true, result });
  } catch (err) {
    console.error("SEND ERROR:", err);
    return res.status(500).json({ success: false, error: err.message });
  }
};

// 6. Send Bulk Emails (direct)
exports.sendMultiple = async (req, res) => {
  console.log("sendMultiple body:", req.body);
  try {
    const { recipients, subject, message, email } = req.body;
    if (!email)
      return res.status(400).json({ success: false, error: "email required" });
    if (!Array.isArray(recipients) || recipients.length === 0)
      return res
        .status(400)
        .json({ success: false, error: "recipients array required" });

    const results = [];
    for (const recipient of recipients) {
      try {
        await mailService.sendEmailViaOutlook(
          recipient,
          subject,
          message,
          email
        );
        results.push({ to: recipient, status: "sent" });
      } catch (err) {
        results.push({ to: recipient, status: "failed", error: err.message });
      }
    }
    return res.json({ success: true, results });
  } catch (err) {
    console.error("MULTI SEND ERROR:", err);
    return res.status(500).json({ success: false, error: err.message });
  }
};

// 7. Get User Queue (for dashboard)
exports.getQueue = async (req, res) => {
  try {
    const { email } = req.query;
    if (!email) return res.status(400).json({ error: "Email required" });
    if (!EmailQueue)
      return res.status(500).json({ error: "EmailQueue model missing" });

    const items = await EmailQueue.findAll({
      where: { user_email: email },
      order: [["created_at", "DESC"]],
    });

    return res.json({ success: true, data: items });
  } catch (err) {
    console.error("QUEUE ERROR:", err);
    return res.status(500).json({ error: "Queue fetch failed" });
  }
};

// 8. Enqueue bulk (adds PENDING jobs)
exports.enqueueBulk = async (req, res) => {
  try {
    const { recipients, subject, message, email } = req.body;

    if (!Array.isArray(recipients) || recipients.length === 0) {
      return res.status(400).json({ error: "Invalid recipients array" });
    }

    let count = 0;

    for (const r of recipients) {
      // 1. Insert into DB using Sequelize
      const row = await EmailQueue.create({
        user_email: email,
        recipient: r,
        subject,
        message
      });

      // 2. Queue job
      await emailQueue.add("outlook-send", { queueId: row.id });

      count++;
    }

    return res.json({ queued: count });
  } catch (err) {
    console.error("enqueue-bulk error:", err);
    return res.status(500).json({ error: err.message });
  }
};


// 📌 Email Open Tracking Pixel
exports.trackOpen = async (req, res) => {
  console.log("trackOpen query:", req.query);
  try {
    const { queueId } = req.query;
    if (!queueId) return res.sendStatus(400);

    const job = await EmailQueue.findByPk(queueId);
    if (!job) return res.sendStatus(404);

    // Update opened_at only once
    if (!job.opened_at) {
      job.opened_at = new Date();
      await job.save();
      console.log(`📬 Email opened → ${job.recipient}`);
    }

    // Return 1x1 transparent pixel
    const pixel = Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMB/Ub8ns8AAAAASUVORK5CYII=",
      "base64"
    );
    res.set("Content-Type", "image/png");
    return res.send(pixel);

  } catch (err) {
    console.error("Track Open Error:", err);
    res.sendStatus(500);
  }
};

