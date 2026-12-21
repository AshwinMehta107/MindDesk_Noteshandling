const mongoose = require("mongoose");
const { randomInt, createHmac, randomBytes } = require("node:crypto");
const { rateLimit } = require("express-rate-limit");
const secret = process.env.SESSION_SECRET || randomBytes(32);
const Code = mongoose.model("Code", new mongoose.Schema({
  _id: String, digest: String, attempts: Number, expires: { type: Date, expires: 0 },
}));

function digest(id, code) {
  return createHmac("sha256", secret).update(id + ":" + code).digest("hex");
}

exports.sendLimit = rateLimit({
  windowMs: 15 * 60 * 1000, limit: 8,
  message: { message: "Please wait before requesting another code." },
});

exports.send = async (req, res) => {
  const { sendCode } = req.app.locals.services;
  if (!sendCode) return res.status(503).json({ message: "Email delivery isn't configured yet." });
  const { email, purpose } = req.body;
  if (!["reset", "signup", "verify"].includes(purpose) ||
      (purpose === "verify" && email !== req.account?.email)) {
    return res.status(400).json({ message: "Invalid verification request." });
  }
  const id = purpose + ":" + email;
  const code = String(randomInt(100000, 1000000));
  const value = digest(id, code);
  try {
    await Code.updateOne({ _id: id, expires: { $lt: new Date(Date.now() + 540000) } },
      { $set: { digest: value, attempts: 0, expires: new Date(Date.now() + 600000) } },
      { upsert: true });
  } catch (error) {
    if (error.code === 11000) return res.status(429).json({ message: "Wait one minute before requesting a new code." });
    throw error;
  }
  try {
    await sendCode(email, code, purpose);
    res.sendStatus(204);
  } catch {
    await Code.deleteOne({ _id: id, digest: value });
    res.status(503).json({ message: "Code delivery failed. Please try again later." });
  }
};

exports.consume = async (email, purpose, code) => {
  if (typeof code !== "string" || !/^\d{6}$/.test(code)) return false;
  const id = purpose + ":" + email;
  const filter = { _id: id, attempts: { $lt: 5 }, expires: { $gt: new Date() } };
  const value = digest(id, code);
  if (await Code.findOneAndDelete({ ...filter, digest: value })) return true;
  await Code.updateOne({ ...filter, digest: { $ne: value } }, { $inc: { attempts: 1 } });
  return false;
};
