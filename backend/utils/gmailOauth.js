const { google } = require("googleapis");
const nodemailer = require("nodemailer");
const { error } = require("winston");

const client_id =
  "752085297590-nfs51t30ofojimf31c0p72ksvovu6ujj.apps.googleusercontent.com";
const client_secret = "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";
const redirect_uri = "https://developers.google.com/oauthplayground";
const refresh_token =
  "1//04IMaNtJ1vpWaCgYIARAAGAQSNwF-L9Ir9JqQ3KJkg0qXw3NL6KiwvC1ia0pWmiAIC_LaFlbZtVU_NoPnoeIky7Vie7mIbkDaUds";

const oAuth2Client = new google.auth.OAuth2(
  client_id,
  client_secret,
  redirect_uri
);
oAuth2Client.setCredentials({ refresh_token: refresh_token });

async function sendMail() {
  try {
    const accessToken = await oAuth2Client.getAccessToken();

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        type: "OAuth2",
        user: "charansai.akkineni@gmail.com",
        clientId: client_id,
        clientSecret: client_secret,
        refreshToken: refresh_token,
        accessToken: accessToken,
      },
    });
    const mailOptions={
        from:"CHARAN 🙋‍♂️ <charansai.akkineni@gmail.com>",
        to:"saikrishna.nersu@samyutha.com",
        subject:"Hello from gmail API",
        text:"Hi How are you ",
        html:"<h1>Hi How are you</h1>"
    }

    const result = await transporter.sendMail(mailOptions);
    return result;
  } catch (error) {
    return error;
  }
}

sendMail().then(result=>console.log(result ))
            .catch(error=>console.log(error));
