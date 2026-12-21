const nodemailer = require("nodemailer");
const { OAuth2Client } = require("google-auth-library");
const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM, GOOGLE_CLIENT_ID } = process.env;
const port = Number(SMTP_PORT || 587);

if (SMTP_HOST && SMTP_USER && SMTP_PASS) {
  const transport = nodemailer.createTransport({
    host: SMTP_HOST, port, secure: port === 465, requireTLS: port !== 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
  exports.sendCode = (email, code, purpose) => transport.sendMail({
    from: SMTP_FROM || SMTP_USER, to: email,
    subject: purpose === "reset" ? "Reset your MINO password" : "Verify your MINO email",
    text: "Your MINO code is " + code + ". It expires in 10 minutes. If you didn't request it, ignore this message.",
  });
}

if (GOOGLE_CLIENT_ID) {
  const google = new OAuth2Client(GOOGLE_CLIENT_ID);
  exports.googleId = GOOGLE_CLIENT_ID;
  exports.verifyGoogle = async idToken => {
    const ticket = await google.verifyIdToken({ idToken, audience: GOOGLE_CLIENT_ID });
    return ticket.getPayload();
  };
}
