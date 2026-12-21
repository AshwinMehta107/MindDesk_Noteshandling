const express = require("express");
const { rateLimit } = require("express-rate-limit");
const { randomBytes, scrypt, timingSafeEqual } = require("node:crypto");
const { promisify } = require("node:util");
const User = require("../models/User");
const codes = require("../codes");

const router = express.Router();
const derive = promisify(scrypt);
const hash = (password, salt) => derive(password, salt, 64, {
  N: 131072, r: 8, p: 1, maxmem: 160 * 1024 * 1024,
});

const limit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 15,
  skipSuccessfulRequests: true,
  message: { message: "Too many attempts. Try again in 15 minutes." },
});

function validateEmail(req, res, next) {
  const { email } = req.body || {};
  if (typeof email !== "string" || email.length > 254 ||
      !/^[^\s@,;<>"]+@[\w.-]+\.[a-z]{2,}$/i.test(email.trim())) {
    return res.status(400).json({ message: "Enter a valid email address." });
  }
  req.body.email = email.trim().toLowerCase();
  next();
}

function validate(req, res, next) {
  const { password } = req.body || {};
  if (typeof password !== "string" || password.length < 8 || password.length > 128) {
    return res.status(400).json({ message: "Use 8 to 128 characters for your password." });
  }
  validateEmail(req, res, next);
}

function profile(user) {
  const { id, name, email, photo, folders, verified } = user;
  return { id, name, email, photo, folders, verified };
}

function signIn(req, res, next, user, status) {
  req.session.regenerate(error => {
    if (error) return next(error);
    req.session.user = { id: user.id };
    req.session.version = user.sessionVersion;
    req.session.save(error => {
      if (error) return next(error);
      res.status(status).json({ user: profile(user) });
    });
  });
}

router.post("/signup", limit, validate, async (req, res, next) => {
  const { name, email, password } = req.body;
  if (typeof name !== "string" || !name.trim() || name.length > 80) {
    return res.status(400).json({ message: "Enter your full name (up to 80 characters)." });
  }
  const verified = Boolean(req.app.locals.services.sendCode);
  if (verified && !await codes.consume(email, "signup", req.body.code)) return invalidCode(res);
  const salt = randomBytes(16).toString("hex");
  const key = await hash(password, salt);
  try {
    const user = await User.create({ name, email, verified, passwordHash: salt + ":" + key.toString("hex") });
    signIn(req, res, next, user, 201);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "This email is already registered. Log in instead." });
    }
    next(error);
  }
});

router.post("/login", limit, validate, async (req, res, next) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select("+passwordHash");
  const [salt, expected] = user?.passwordHash ? user.passwordHash.split(":") : [randomBytes(16).toString("hex")];
  const key = await hash(password, salt);
  if (!expected || !timingSafeEqual(key, Buffer.from(expected, "hex"))) {
    return res.status(401).json({ message: "Incorrect email or password." });
  }
  signIn(req, res, next, user, 200);
});

router.get("/me", (req, res) => {
  const { sendCode, googleId } = req.app.locals.services;
  res.json({ user: req.account ? profile(req.account) : null, emailEnabled: !!sendCode, googleId });
});

function invalidCode(res) {
  return res.status(400).json({ message: "Invalid or expired code. Request a new one if needed." });
}

router.post("/code", codes.sendLimit, validateEmail, codes.send);
router.post("/reset", limit, validate, async (req, res) => {
  const { email, password, code } = req.body;
  if (!await codes.consume(email, "reset", code)) return invalidCode(res);
  const salt = randomBytes(16).toString("hex");
  const key = await hash(password, salt);
  const user = await User.findOneAndUpdate({ email }, {
    $set: { passwordHash: salt + ":" + key.toString("hex"), verified: true },
    $inc: { sessionVersion: 1 },
  });
  if (!user) return res.status(404).json({ message: "Create an account first." });
  res.sendStatus(204);
});

router.post("/google", limit, async (req, res, next) => {
  const { verifyGoogle } = req.app.locals.services;
  if (!verifyGoogle) return res.status(503).json({ message: "Google login isn't configured." });
  let identity;
  try {
    identity = await verifyGoogle(req.body.credential);
  } catch {
    return res.status(401).json({ message: "Google sign-in failed." });
  }
  if (!identity?.email_verified || !identity.sub || !identity.email) {
    return res.status(401).json({ message: "Google could not verify this email." });
  }
  const email = identity.email.toLowerCase();
  let user = await User.findOne({ googleId: identity.sub });
  if (!user) {
    try {
      user = await User.create({ googleId: identity.sub, email, verified: true,
        name: (identity.name || email).slice(0, 80) });
    } catch (error) {
      if (error.code !== 11000) throw error;
      return res.status(409).json({ message: "This email already has a MINO account. Use your password." });
    }
  }
  signIn(req, res, next, user, 200);
});

router.post("/logout", (req, res, next) => {
  req.session.destroy(error => {
    if (error) return next(error);
    res.clearCookie("mino.sid", { path: "/" });
    res.sendStatus(204);
  });
});

router.use((req, res, next) => {
  if (!req.account) return res.status(401).json({ message: "Please log in." });
  next();
});

router.post("/verify", limit, async (req, res) => {
  if (!await codes.consume(req.account.email, "verify", req.body.code)) return invalidCode(res);
  req.account.verified = true;
  await req.account.save({ validateModifiedOnly: true });
  res.json({ user: profile(req.account) });
});

router.put("/profile", async (req, res) => {
  const { name, photo } = req.body;
  if (typeof name !== "string" || !name.trim() || name.length > 80 ||
      typeof photo !== "string" || photo.length > 300000 ||
      (photo && !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/.test(photo))) {
    return res.status(400).json({ message: "Check your name and photo size." });
  }
  req.account.set({ name, photo });
  await req.account.save();
  res.json({ user: profile(req.account) });
});

router.post("/folders", async (req, res) => {
  const { name } = req.body;
  if (typeof name !== "string" || !name.trim() || name.length > 50) {
    return res.status(400).json({ message: "Enter a folder name up to 50 characters." });
  }
  const user = await User.findByIdAndUpdate(req.userId, { $addToSet: { folders: name.trim() } },
    { returnDocument: "after" });
  res.json({ user: profile(user) });
});

module.exports = router;
