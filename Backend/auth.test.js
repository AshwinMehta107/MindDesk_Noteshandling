const test = require("node:test");
const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");
const mongoose = require("mongoose");
const app = require("./index");
const User = require("./models/User");
const Notes = require("./models/Notes");
const connectDB = require("./Config/dbConnection");

test("the exported app serves health and retries a failed database startup", async t => {
  const server = app.listen(0, "127.0.0.1");
  t.after(() => server.close());
  await require("node:events").once(server, "listening");
  const url = "http://127.0.0.1:" + server.address().port;
  const connect = t.mock.method(mongoose, "connect", async () => {
    throw new Error("Simulated outage");
  });
  const log = t.mock.method(console, "error", () => {});
  assert.equal((await fetch(url + "/health")).status, 200);
  assert.equal((await fetch(url + "/api/auth/login", { method: "POST", body: "text" })).status, 415);
  assert.equal(connect.mock.callCount(), 0);
  for (let attempt = 1; attempt <= 2; attempt++) {
    const response = await fetch(url + "/api/auth/me");
    assert.equal(response.status, 503);
    assert.equal(response.headers.get("cache-control"), "no-store");
    assert.equal(connect.mock.callCount(), attempt);
    assert.equal(log.mock.callCount(), attempt);
  }
});

// Opt in because the test writes temporary accounts to the configured database.
test("sessions and note ownership", { skip: process.env.RUN_DB_TESTS !== "1" }, async t => {
  await connectDB();

  await User.init();
  const services = {};
  const server = app.createApp(services).listen(0, "127.0.0.1");
  await require("node:events").once(server, "listening");
  const url = "http://127.0.0.1:" + server.address().port + "/api";
  const account = () => ({ name: "Test User", email: randomUUID() + "@example.invalid", password: randomUUID() });
  const a = account(), b = account(), c = account(), d = account();
  const cookies = new Set();
  t.after(async () => {
    for (const cookie of cookies) {
      await fetch(url + "/auth/logout", { method: "POST", headers: { cookie, "Content-Type": "application/json" }, body: "{}" });
    }
    server.close();
    const emails = [a.email, b.email, c.email, d.email];
    const users = await User.find({ email: { $in: emails } }).distinct("_id");
    await mongoose.model("Code").deleteMany({ _id: { $in: emails.flatMap(email =>
      ["verify:", "signup:", "reset:"].map(prefix => prefix + email)) } });
    await Notes.deleteMany({ owner: { $in: users } });
    await User.deleteMany({ _id: { $in: users } });
    await mongoose.disconnect();
  });

  async function request(method, path, status, cookie = "", data) {
    const response = await fetch(url + path, {
      method, headers: { cookie, "Content-Type": "application/json" }, body: JSON.stringify(data),
    });
    assert.equal(response.status, status, method + " " + path + " returned " + response.status);
    const session = response.headers.get("set-cookie")?.split(";")[0];
    if (session && status !== 204) cookies.add(session);
    return { session, body: status === 204 ? null : await response.json() };
  }

  await request("GET", "/notes", 401);
  await request("POST", "/auth/signup", 400, "", { ...a, password: "short" });
  await request("POST", "/auth/signup", 400, "", { ...a, name: "   " });
  const first = await request("POST", "/auth/signup", 201, "", { ...a, name: "  Test User  " });
  assert.equal(first.body.user.name, a.name);
  assert.equal(first.body.user.email, a.email);
  await request("POST", "/auth/signup", 409, "", { ...a, email: a.email.toUpperCase() });
  const note = { title: "Sample", content: "Private" };
  const created = await request("POST", "/notes", 201, first.session, note);
  const path = "/notes/" + created.body.note._id;
  await request("POST", "/auth/logout", 204, first.session, {});
  await request("GET", path, 401, first.session);
  await request("POST", "/auth/login", 401, "", { ...a, password: b.password });
  const { session } = await request("POST", "/auth/login", 200, "", { email: a.email, password: a.password });
  assert.equal((await request("GET", "/auth/me", 200, session)).body.user.name, a.name);
  assert.equal((await request("GET", "/auth/me", 200, session)).body.user.email, a.email);
  const other = await request("POST", "/auth/signup", 201, "", b);
  assert.deepEqual((await request("GET", "/notes", 200, other.session)).body, []);
  await request("GET", path, 404, other.session);
  await request("PUT", path, 404, other.session, note);
  await request("DELETE", path, 404, other.session);
  await request("PUT", path, 200, session, { ...note, title: "Updated", owner: other.body.user.id });
  assert.equal((await request("GET", path, 200, session)).body.note.title, "Updated");
  const photo = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M/wHwAF/gL+AvzZVwAAAABJRU5ErkJggg==";
  await request("PUT", "/auth/profile", 200, session, { name: "User Two", photo });
  assert.equal((await request("GET", "/auth/me", 200, session)).body.user.photo, photo);
  await request("POST", "/auth/folders", 200, session, { name: "Class" });
  const edited = await request("PUT", path, 200, session, { folder: "Class", category: "Math", pinned: true });
  assert.equal(edited.body.pinned, true);
  assert.equal(edited.body.folder, "Class");
  assert.equal(edited.body.category, "Math");
  await request("PUT", path, 200, session, { status: "archived" });
  await request("DELETE", path + "?permanent=true", 404, session);
  assert.equal((await request("DELETE", path, 200, session)).body.status, "trash");
  assert.equal((await request("PUT", path, 200, session, { status: "active" })).body.status, "active");
  await request("DELETE", path, 200, session);
  await request("DELETE", path + "?permanent=true", 200, session);
  await request("GET", path, 404, session);
  // Simulate an account registered before signup collected names.
  await User.collection.updateOne({ email: b.email }, { $unset: { name: "" } });
  const legacy = await request("POST", "/auth/login", 200, "", { email: b.email, password: b.password });
  assert.equal(legacy.body.user.email, b.email);
  let code;
  services.sendCode = async (email, value) => { code = value; };
  await request("POST", "/auth/code", 204, session, { email: a.email, purpose: "verify" });
  assert.equal((await request("POST", "/auth/verify", 200, session, { code })).body.user.verified, true);
  await request("POST", "/auth/code", 204, "", { email: c.email, purpose: "signup" });
  await request("POST", "/auth/signup", 400, "", { ...c, code: "000000" });
  const verified = await request("POST", "/auth/signup", 201, "", { ...c, code });
  assert.equal(verified.body.user.verified, true);
  await request("POST", "/auth/code", 204, "", { email: a.email, purpose: "reset" });
  const reset = { email: a.email, code, password: randomUUID() };
  await request("POST", "/auth/reset", 204, "", reset);
  await request("POST", "/auth/reset", 400, "", reset);
  await request("GET", "/notes", 401, session);
  await request("POST", "/auth/login", 200, "", reset);
  services.verifyGoogle = async () => ({ email: d.email, name: d.name, email_verified: true, sub: d.email });
  const google = await request("POST", "/auth/google", 200, "", { credential: "test" });
  assert.equal(google.body.user.email, d.email);
  assert.equal((await request("POST", "/auth/google", 200, "", { credential: "test" })).body.user.id, google.body.user.id);
});
