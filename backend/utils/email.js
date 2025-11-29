const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true,
  auth: {
    user: process.env.SMTP_EMAIL,
    pass: process.env.SMTP_PASS,
  },
    logger: true,
  debug: true,
  tls: {
    ciphers: 'SSLv3',
  },
});


exports.sendVerificationEmail = async (to, verifyLink) => {
  const mailOptions = {
    from: process.env.SMTP_EMAIL,
    to,
    subject: "Verify Your Account",
    html: `
      <p>Welcome! Click below to verify your email:</p>
      <a href="${verifyLink}">Verify Email</a>
    `,
  };

  await transporter.sendMail(mailOptions);
};
