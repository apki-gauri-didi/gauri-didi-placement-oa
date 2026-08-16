const express = require("express");
const cors = require("cors");
const { v4: uuidv4 } = require("uuid");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_KEY = process.env.ADMIN_KEY || "change-this-key";

const DATA = path.join(__dirname, "data.json");

app.use(cors());
app.use(express.json({ limit: "100kb" }));

// Serve the frontend
app.use(express.static(__dirname));

function read() {
  try {
    return JSON.parse(fs.readFileSync(DATA, "utf8"));
  } catch {
    return { attempts: [] };
  }
}

function write(data) {
  fs.writeFileSync(DATA, JSON.stringify(data, null, 2));
}

if (!fs.existsSync(DATA)) {
  write({ attempts: [] });
}

// Homepage
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

// Health check
app.get("/api/health", (req, res) => {
  res.json({ ok: true });
});

// Save an OA attempt
app.post("/api/attempts", (req, res) => {
  const body = req.body || {};

  if (!body.name || typeof body.score !== "number") {
    return res.status(400).json({
      error: "Missing required fields"
    });
  }

  const db = read();

  const attempt = {
    ...body,
    attemptId: uuidv4(),
    createdAt: new Date().toISOString()
  };

  db.attempts.push(attempt);
  write(db);

  res.status(201).json({
    ok: true,
    attemptId: attempt.attemptId
  });
});

// Admin authentication
function admin(req, res, next) {
  if (req.get("x-admin-key") !== ADMIN_KEY) {
    return res.status(401).json({
      error: "Unauthorized"
    });
  }

  next();
}

// Admin statistics
app.get("/api/admin/summary", admin, (req, res) => {
  const attempts = read().attempts;

  const averageScore = attempts.length
    ? attempts.reduce((sum, x) => sum + x.score, 0) / attempts.length
    : 0;

  const byYear = {};
  const categories = {};

  attempts.forEach((x) => {
    byYear[x.year] = byYear[x.year] || [];
    byYear[x.year].push(x.score);

    for (const [category, value] of Object.entries(x.breakdown || {})) {
      categories[category] = categories[category] || {
        correct: 0,
        total: 0
      };

      categories[category].correct += value.c;
      categories[category].total += value.t;
    }
  });

  const yearAverage = {};

  Object.entries(byYear).forEach(([year, scores]) => {
    yearAverage[year] = Math.round(
      scores.reduce((sum, score) => sum + score, 0) / scores.length
    );
  });

  const categoryAccuracy = {};

  Object.entries(categories).forEach(([category, value]) => {
    categoryAccuracy[category] = Math.round(
      (value.correct / value.total) * 100
    );
  });

  res.json({
    attempts: attempts.length,
    averageScore: Number(averageScore.toFixed(1)),
    yearAverage,
    categoryAccuracy,
    recent: attempts.slice(-20).reverse()
  });
});

app.listen(PORT, () => {
  console.log(`Gauri Didi Placement OA running at http://localhost:${PORT}`);
});