// src/utils/outlook/send.js
const axios = require('axios');

exports.sendEmail = async (to, subject, content, accessToken) => {
  if (!accessToken) throw new Error('No access token');

  const payload = {
    message: {
      subject,
      body: { contentType: 'Text', content },
      toRecipients: (Array.isArray(to) ? to : [to]).map(address => ({ emailAddress: { address } }))
    },
    saveToSentItems: true
  };

  await axios.post('https://graph.microsoft.com/v1.0/me/sendMail', payload, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    }
  });

  return { ok: true };
};

exports.sendBulkQueued = async (req, res) => {
  try {
    const { recipients, subject, message, email } = req.body;

    if (!recipients || !Array.isArray(recipients) || recipients.length === 0) {
      return res.status(400).json({ error: "No recipients" });
    }

    const queueItems = recipients.map((r) => ({
      user_email: email,
      recipient: r,
      subject,
      message,
    }));

    await EmailQueue.bulkCreate(queueItems);

    return res.json({
      success: true,
      queued: queueItems.length,
      message: "Emails added to queue. Will send automatically."
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Queue insert failed" });
  }
};