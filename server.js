const path = require("node:path");
const fs = require("node:fs");
const express = require("express");
const cookieParser = require("cookie-parser");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const mysql = require("mysql2/promise");
const openapiDocument = require("./openapi");

const app = express();
const port = Number(process.env.PORT || 3000);
const jwtSecret = process.env.APP_JWT_SECRET;
const databaseUrl = process.env.DATABASE_URL;

if (!jwtSecret) throw new Error("APP_JWT_SECRET is not configured");
if (!databaseUrl) throw new Error("DATABASE_URL is not configured");

const db = mysql.createPool(databaseUrl);

app.disable("x-powered-by");
app.use(express.json({ limit: "32kb" }));
app.use(cookieParser());
app.get("/", (_req, res) => res.redirect("/docs"));
app.use(express.static(path.join(__dirname, "public"), { extensions: ["html"] }));

const swaggerPage = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><title>FastAPI Auth API — Swagger UI</title>
<link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css"/></head>
<body><div id="swagger-ui"></div><script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
<script>window.ui=SwaggerUIBundle({url:"/openapi.json",dom_id:"#swagger-ui",deepLinking:true,persistAuthorization:true,displayRequestDuration:true});</script></body></html>`;

const publicUser = (user) => ({
  id: user.id,
  username: user.username,
  email: user.email,
  created_at: user.created_at,
});

const issueToken = (user) => jwt.sign(
  { sub: String(user.id), email: user.email, username: user.username },
  jwtSecret,
  { algorithm: "HS256", expiresIn: "15m" },
);

function getToken(req) {
  const authorization = req.get("authorization");
  if (authorization && authorization.toLowerCase().startsWith("bearer ")) {
    return authorization.slice(7).trim();
  }
  return req.cookies.auth_token || null;
}

function requireAuth(req, res, next) {
  const token = getToken(req);
  if (!token) return res.status(401).json({ detail: "authentication required" });
  try {
    const payload = jwt.verify(token, jwtSecret, { algorithms: ["HS256"] });
    req.auth = { id: Number(payload.sub), email: payload.email, username: payload.username };
    return next();
  } catch {
    return res.status(401).json({ detail: "could not validate credentials" });
  }
}

async function findUserByEmail(email) {
  const [rows] = await db.query(
    "SELECT id, username, email, password_hash, created_at FROM users WHERE email = ? LIMIT 1",
    [email],
  );
  return rows[0] || null;
}

async function findUserById(id) {
  const [rows] = await db.query(
    "SELECT id, username, email, created_at FROM users WHERE id = ? LIMIT 1",
    [id],
  );
  return rows[0] || null;
}

function validateRegistration(body) {
  const username = typeof body.username === "string" ? body.username.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";
  const errors = {};
  if (username.length < 2 || username.length > 20) errors.username = "Username must be 2–20 characters.";
  if (!/^\S+@\S+\.\S+$/.test(email)) errors.email = "Enter a valid email address.";
  if (password.length < 6) errors.password = "Password must be at least 6 characters.";
  return { username, email, password, errors };
}

async function register(req, res, next) {
  const { username, email, password, errors } = validateRegistration(req.body || {});
  if (Object.keys(errors).length) return res.status(422).json({ detail: "validation failed", errors });
  try {
    const passwordHash = await bcrypt.hash(password, 12);
    const [result] = await db.query(
      "INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)",
      [username, email, passwordHash],
    );
    const user = { id: result.insertId, username, email };
    return res.status(201).json({ message: "new user created", user: publicUser(user) });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ detail: "email or username already registered" });
    }
    return next(error);
  }
}

async function login(req, res, next) {
  const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const password = typeof req.body?.password === "string" ? req.body.password : "";
  const user = await findUserByEmail(email);
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    return res.status(401).json({ detail: "invalid email or password" });
  }
  const accessToken = issueToken(user);
  res.cookie("auth_token", accessToken, {
    httpOnly: true,
    secure: true,
    sameSite: "none",
    maxAge: 15 * 60 * 1000,
    path: "/",
  });
  return res.json({ "access token": accessToken, "token type": "bearer", user: publicUser(user) });
}

async function listUsers(req, res, next) {
  try {
    const [rows] = await db.query("SELECT id, username, email, created_at FROM users ORDER BY id DESC");
    return res.json(rows);
  } catch (error) {
    return next(error);
  }
}

async function getUser(req, res, next) {
  try {
    const user = await findUserById(Number(req.params.userId));
    if (!user) return res.status(404).json({ detail: "user not found" });
    return res.json(user);
  } catch (error) {
    return next(error);
  }
}

async function deleteUser(req, res, next) {
  try {
    const [result] = await db.query("DELETE FROM users WHERE id = ?", [Number(req.params.userId)]);
    if (!result.affectedRows) return res.status(404).json({ detail: "user does not exist" });
    return res.json({ message: "user deleted" });
  } catch (error) {
    return next(error);
  }
}

app.get("/health", (_req, res) => res.status(200).json({ status: "ok" }));
app.get("/api/health", (_req, res) => res.status(200).json({ status: "ok" }));
app.get(["/docs", "/api/docs"], (_req, res) => res.type("html").send(swaggerPage));
app.get(["/openapi.json", "/api/openapi.json"], (_req, res) => res.json(openapiDocument));
app.post(["/api/register", "/register"], register);
app.post(["/api/login", "/login"], login);
app.post("/api/logout", (_req, res) => {
  res.clearCookie("auth_token", { httpOnly: true, secure: true, sameSite: "none", path: "/" });
  return res.json({ message: "logged out" });
});
app.get(["/api/me"], requireAuth, async (req, res, next) => {
  try {
    const user = await findUserById(req.auth.id);
    return user ? res.json(user) : res.status(401).json({ detail: "user no longer exists" });
  } catch (error) {
    return next(error);
  }
});
app.get(["/api/users", "/users"], requireAuth, listUsers);
app.get(["/api/user/:userId", "/user/:userId"], requireAuth, getUser);
app.delete(["/api/delete/:userId", "/delete/:userId"], requireAuth, deleteUser);

app.use((error, _req, res, _next) => {
  console.error(error);
  return res.status(500).json({ detail: "internal server error" });
});

async function ensureSchema() {
  const connection = await db.getConnection();
  try {
    const migrationSql = fs.readFileSync(path.join(__dirname, "migrations/001_init.sql"), "utf8");
    for (const statement of migrationSql.split(";").map((item) => item.trim()).filter(Boolean)) {
      await connection.query(statement);
    }
    const [rows] = await connection.query("SELECT version FROM schema_migrations WHERE version = ?", ["001_init"]);
    if (!rows.length) {
      await connection.query("INSERT INTO schema_migrations (version) VALUES (?)", ["001_init"]);
    }
  } finally {
    connection.release();
  }
}

async function start() {
  await ensureSchema();
  app.listen(port, "0.0.0.0", () => console.log(`gitproject listening on ${port}`));
}

start().catch((error) => {
  console.error("Startup failed", error);
  process.exit(1);
});
