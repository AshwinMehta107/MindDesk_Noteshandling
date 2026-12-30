const path = require("node:path");
try {
  process.loadEnvFile(path.join(__dirname, ".env"));
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}

const express = require("express");
const cors = require("cors");
const session = require("express-session");
const { MongoStore } = require("connect-mongo");
const mongoose = require("mongoose");
const { randomBytes } = require("node:crypto");
const connectDB = require("./Config/dbConnection");
const User = require("./models/User");

function createApp(services = require("./services")) {
  const app = express();
  app.locals.services = services;
  const production = process.env.NODE_ENV === "production";
  if (production && !process.env.SESSION_SECRET)
    throw new Error("Set SESSION_SECRET in production");
  if (process.env.VERCEL) app.set("trust proxy", 1);

  app.use(
    cors({
      origin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
      credentials: true,
    }),
  );
  app.get(["/", "/health"], (req, res) => res.json({ message: "Server is running" }));
  app.use("/api", (req, res, next) => {
    res.set("Cache-Control", "no-store");
    if (
      ["POST", "PUT", "PATCH"].includes(req.method) &&
      !req.is("application/json")
    ) {
      return res.status(415).json({ message: "Send a JSON request." });
    }
    next();
  });
  app.use(express.json({ limit: "400kb" }));

  // Share one Mongo client and one session store across concurrent cold-start requests.
  async function initializeSession() {
    if (mongoose.connection.readyState !== 1) await connectDB();
    await User.init();
    return session({
      name: "mino.sid",
      secret: process.env.SESSION_SECRET || randomBytes(32).toString("hex"),
      resave: false,
      saveUninitialized: false,
      store: MongoStore.create({
        client: mongoose.connection.getClient(),
        dbName: mongoose.connection.name,
      }),
      cookie: {
        httpOnly: true,
        sameSite: "lax",
        secure: production,
        maxAge: 7 * 86400000,
      },
    });
  }

  let sessionReady;
  app.use("/api", async (req, res, next) => {
    sessionReady ??= initializeSession().catch(error => {
      sessionReady = undefined;
      console.error("Database initialization failed", error.name, error.code);
      return null;
    });
    const handleSession = await sessionReady;
    if (!handleSession)
      return res.status(503).json({ message: "Database connection failed" });
    handleSession(req, res, next);
  });

  app.use("/api", async (req, res, next) => {
    if (req.session.user) {
      const user = await User.findById(req.session.user.id);
      if (user && user.sessionVersion === (req.session.version ?? 0)) {
        req.account = user;
        req.userId = user.id;
      }
    }
    next();
  });
  app.use("/api/auth", require("./routes/auth"));
  app.use(
    "/api/notes",
    (req, res, next) => {
      if (!req.account)
        return res.status(401).json({ message: "Please log in." });
      next();
    },
    require("./routes/notes.routes"),
  );

  app.use((error, req, res, next) => {
    if (error.type === "entity.parse.failed")
      return res.status(400).json({ message: "Invalid JSON." });
    if (error.status === 400)
      return res.status(400).json({ message: "Check your input." });
    if (error.status === 413)
      return res.status(413).json({ message: "Upload is too large." });
    console.error(error.name, error.code);
    res.status(500).json({ message: "An unexpected server error occurred" });
  });
  return app;
}

const app = createApp();
if (require.main === module) {
  const port = process.env.PORT || 3000;
  app.listen(port, () =>
    console.log("Server is running on port", port),
  );
}

module.exports = app;
module.exports.createApp = createApp;
