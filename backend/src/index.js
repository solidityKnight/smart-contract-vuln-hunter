// src/index.js
const express = require("express");
const cors = require("cors");

const staticAnalyzer = require("./analyzers/staticAnalyzer");
const generateReport = require("./generators/reportGenerator");

const app = express();
app.use(cors());
app.use(express.json());

app.post("/analyze", (req, res) => {
  const { sourceCode } = req.body;

  if (!sourceCode) {
    return res.status(400).json({ error: "Source code required" });
  }

  const findings = staticAnalyzer(sourceCode);
  const report = generateReport(findings);

  res.json(report);
});

const securityContent = require("./education/securityContent");

app.get("/education", (req, res) => {
  res.json(securityContent);
});

app.listen(5000, () => {
  console.log("✅ Backend running on http://localhost:5000");
});
